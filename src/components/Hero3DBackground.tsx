import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// 3D layered water surface + caustic refraction + soft volumetric light rays (light-mode palette)
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouseEnergy;

  // Smooth 2D hash & value noise for organic water caustics
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // 3D water surface height field with multi-directional swells + cursor ripple
  float waterHeight(vec2 uv, float t, vec2 mouseUv, float energy) {
    // Gentle 3D perspective foreshortening along Y
    vec2 p = vec2(uv.x * 3.4, uv.y * 4.2);

    float w = 0.0;
    w += sin(p.x * 1.15 + t * 0.55 + cos(p.y * 0.8 - t * 0.35)) * 0.38;
    w += sin(p.y * 1.65 - t * 0.48 + sin(p.x * 0.9 + t * 0.25)) * 0.32;
    w += sin((p.x + p.y) * 1.35 + t * 0.42) * 0.22;
    w += (noise(p * 1.1 + vec2(t * 0.14, -t * 0.11)) - 0.5) * 0.45;
    w += (noise(p * 2.3 - vec2(t * 0.18, t * 0.12)) - 0.5) * 0.22;

    // Smooth interactive cursor ripple
    vec2 delta = uv - mouseUv;
    float dist = length(delta);
    float ripple = sin(dist * 24.0 - t * 4.2) * exp(-dist * 4.6) * energy * 0.55;
    return w + ripple;
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 uv = vec2((st.x - 0.5) * aspect, st.y - 0.5);
    vec2 mouseUv = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);

    float t = u_time * 0.72;

    // Finite-difference 3D surface normal for caustic refraction & specular highlights
    float eps = 0.0045;
    float hC = waterHeight(uv, t, mouseUv, u_mouseEnergy);
    float hX = waterHeight(uv + vec2(eps, 0.0), t, mouseUv, u_mouseEnergy);
    float hY = waterHeight(uv + vec2(0.0, eps), t, mouseUv, u_mouseEnergy);

    vec3 normal = normalize(vec3((hC - hX) * 14.0, (hC - hY) * 14.0, 1.0));

    // Directional sky light tilted subtly by cursor position
    vec3 lightDir = normalize(vec3(
      0.32 + (u_mouse.x - 0.5) * 0.18,
      0.55 + (u_mouse.y - 0.5) * 0.14,
      0.85
    ));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0);
    float spec = pow(clamp(dot(normal, halfVec), 0.0, 1.0), 26.0);

    // Caustic web intensity from normal curvature convergence
    float caustic = pow(clamp(1.0 - abs(hX - hC) * 42.0, 0.0, 1.0), 3.0) * 0.35
                  + pow(clamp(diffuse, 0.0, 1.0), 4.0) * 0.42;

    // Soft moving volumetric light rays from top-right
    float rayCoord = (st.x * 1.15 + st.y * 0.65) * 3.8 + (u_mouse.x - 0.5) * 0.25;
    float rays = 0.5 + 0.5 * sin(rayCoord + t * 0.35 + noise(vec2(rayCoord * 0.5, t * 0.15)) * 1.6);
    rays = pow(rays, 2.4) * smoothstep(0.05, 0.95, st.y) * 0.32;

    // Light, airy corporate palette (crisp white -> ice blue -> soft cyan/royal blue accents)
    vec3 cWhite = vec3(0.992, 0.996, 1.0);
    vec3 cIce   = vec3(0.922, 0.957, 1.0);      // #ebf4ff
    vec3 cSky   = vec3(0.796, 0.886, 0.996);    // #cbe2fe
    vec3 cCyan  = vec3(0.722, 0.898, 0.992);    // #b8e5fd
    vec3 cRoyal = vec3(0.231, 0.510, 0.965);    // #3b82f6

    // Base atmospheric gradient (lighter on left for headline readability, richer ice-blue on right)
    float rightSweep = smoothstep(0.0, 1.0, st.x * 0.78 + (1.0 - st.y) * 0.22);
    vec3 col = mix(cWhite, cIce, 0.35 + 0.55 * rightSweep);

    // Blend 3D water wave depth & caustic glow
    float waveMix = smoothstep(-0.45, 0.55, hC);
    col = mix(col, cSky, waveMix * 0.36 * (0.45 + 0.55 * rightSweep));
    col = mix(col, cCyan, clamp(caustic, 0.0, 1.0) * 0.38);

    // Soft volumetric rays + crisp specular water glints
    col += vec3(0.94, 0.97, 1.0) * rays * 0.45;
    col += mix(cWhite, cRoyal, 0.22) * spec * 0.32;

    // Subtle cursor glow halo
    float cursorHalo = exp(-length(uv - mouseUv) * 3.8) * u_mouseEnergy * 0.08;
    col = mix(col, cCyan, cursorHalo);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function Hero3DBackground({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    gl.useProgram(program);

    // Full-screen quad
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uMouseEnergy = gl.getUniformLocation(program, "u_mouseEnergy");

    let width = 1;
    let height = 1;

    function updateSize() {
      if (!canvas || !container || !gl) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    // Smooth pointer state
    const targetMouse = { x: 0.65, y: 0.55 };
    const currentMouse = { x: 0.65, y: 0.55 };
    let targetEnergy = 0.0;
    let currentEnergy = 0.0;

    function handlePointerMove(e: PointerEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(
        1,
        Math.max(0, 1 - (e.clientY - rect.top) / rect.height)
      );
      targetEnergy = 1.0;
    }

    function handlePointerLeave() {
      targetEnergy = 0.0;
    }

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    setWebglReady(true);

    let rafId = 0;
    const startTime = performance.now();

    function render(now: number) {
      if (!gl) return;
      const elapsed = (now - startTime) * 0.001;

      // Smooth damping for refined motion
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06;
      currentEnergy += (targetEnergy - currentEnergy) * 0.04;
      targetEnergy *= 0.985;

      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(uMouseEnergy, currentEnergy);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [containerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Clean static atmospheric fallback (for SSR, reduced-motion, or non-WebGL) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,#dbeafe_0%,#eff6ff_48%,#ffffff_100%)]" />

      {/* Interactive 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          webglReady ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
