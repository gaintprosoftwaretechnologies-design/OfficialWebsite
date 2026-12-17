import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

const GLASS_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouseLocal;
  uniform float uMouseEnergy;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vElevation;

  // Continuous, smooth domain-warped liquid-glass elevation field
  float liquidWave(vec2 p, float t) {
    // Sweeping diagonal S-curve flow from top-right down toward bottom-center
    float s1 = p.x * 0.34 + p.y * 0.44;
    float s2 = p.x * -0.26 + p.y * 0.38;

    float warpX = sin(p.y * 0.22 + t * 0.42) * 1.35;
    float warpY = cos(p.x * 0.20 - t * 0.36) * 1.05;

    float f1 = sin(s1 * 1.15 + warpX * 0.55 - t * 0.65) * 1.10;
    float f2 = sin(s2 * 1.50 + warpY * 0.48 + t * 0.52) * 0.58;
    float f3 = cos((p.x * 0.55 - p.y * 0.22) - t * 0.78) * 0.28;

    // Gentle cursor ripple distortion
    float d = length(p - uMouseLocal);
    float ripple = sin(d * 2.4 - t * 4.4) * exp(-d * 0.30) * uMouseEnergy * 0.55;
    float lift = exp(-d * 0.36) * uMouseEnergy * 0.65;

    return f1 + f2 + f3 + ripple + lift;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float h = liquidWave(pos.xy, uTime);
    float eps = 0.10;
    float hx = liquidWave(pos.xy + vec2(eps, 0.0), uTime);
    float hy = liquidWave(pos.xy + vec2(0.0, eps), uTime);

    pos.z += h;

    vec3 localN = normalize(vec3(h - hx, h - hy, eps));
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);

    vElevation = h;
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * localN);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GLASS_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform vec2 uPointerNdc;
  uniform float uMouseEnergy;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vElevation;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Dynamic studio light shifting smoothly with pointer
    vec3 L1 = normalize(vec3(
      0.48 + uPointerNdc.x * 0.35 * uMouseEnergy,
      0.78 + uPointerNdc.y * 0.25 * uMouseEnergy,
      0.64
    ));
    vec3 L2 = normalize(vec3(-0.65, 0.32, 0.55));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H1 = normalize(L1 + V);
    float silkySpec = pow(max(dot(N, H1), 0.0), 14.0);
    float crispSpec = pow(max(dot(N, H1), 0.0), 56.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Flowing optical caustic light streaks refracting along the curves
    float flowCoord = vWorldPos.x * 0.42 + vWorldPos.y * 0.56 - uTime * 0.45 + vElevation * 1.1;
    float caustic1 = pow(0.5 + 0.5 * sin(flowCoord * 3.2 + sin(vWorldPos.y * 0.8 - uTime * 0.3)), 4.0);
    float caustic2 = pow(0.5 + 0.5 * cos(flowCoord * 5.8 - vElevation * 1.8), 6.0);
    float caustics = clamp(caustic1 * 0.65 + caustic2 * 0.55, 0.0, 1.0);

    // Rich optical glass palette (no muddy purple, no flat uniform opacity)
    vec3 cCobalt = vec3(0.114, 0.306, 0.847); // #1d4ed8 deep cobalt inside curves
    vec3 cSky    = vec3(0.376, 0.647, 0.980); // #60a5fa electric sky blue
    vec3 cCyan   = vec3(0.220, 0.741, 0.973); // #38bdf8 bright cyan
    vec3 cAqua   = vec3(0.024, 0.714, 0.831); // #06b6d4 optical cyan
    vec3 cIce    = vec3(0.941, 0.976, 1.000); // #f0f9ff luminous ice-white

    float hNorm = smoothstep(-1.55, 1.55, vElevation);

    vec3 col = mix(cCobalt, cSky, smoothstep(0.05, 0.58, hNorm));
    col = mix(col, mix(cCyan, cAqua, 0.35), smoothstep(0.45, 0.95, hNorm));

    // Studio diffuse + caustic refractions + silky specular ridges
    col = col * (0.55 + 0.48 * diff1) + cCyan * diff2 * 0.16;
    col = mix(col, cIce, caustics * 0.52);
    col += mix(cCyan, cIce, 0.65) * silkySpec * 0.38;
    col += vec3(1.0) * crispSpec * 0.92;
    col = mix(col, cIce, fresnel * 0.62);

    // Sweeping organic S-curve spatial envelope:
    // Enters top-right -> wraps behind right dashboard card -> flows down into bottom center
    // Keeps entire left side behind headline, subcopy & buttons pure crisp white
    float sCenterX = 5.4 - smoothstep(4.2, -3.8, vWorldPos.y) * 5.2 + sin(vWorldPos.y * 0.45) * 1.1;
    float distFromS = abs(vWorldPos.x - sCenterX);
    float curveMask = 1.0 - smoothstep(2.2, 7.6, distFromS);

    // Reinforce bottom-center wave sweep while keeping top-left completely clear
    float bottomSweep = (1.0 - smoothstep(-4.2, -0.4, vWorldPos.y)) * smoothstep(-6.2, 1.5, vWorldPos.x);
    float leftClear = smoothstep(-6.8, -0.6, vWorldPos.x);

    float envelope = clamp((curveMask * 0.92 + bottomSweep * 0.65) * leftClear, 0.0, 1.0);

    // Smooth edge falloff (zero hard cutoffs)
    float edgeX = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
    float edgeY = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));

    float alpha = envelope * edgeX * edgeY * (0.28 + 0.48 * hNorm + caustics * 0.22 + fresnel * 0.24);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(alpha, 0.0, 0.88));
  }
`;

const BOKEH_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp((150.0 / max(-mvPos.z, 1.0)) * aSize, 2.5, 18.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAGMENT_SHADER = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.12, d);
    float core = smoothstep(0.22, 0.02, d);
    vec3 col = mix(vColor, vec3(1.0), core * 0.6);
    gl_FragColor = vec4(col, clamp((soft * 0.45 + core * 0.55) * vAlpha, 0.0, 0.85));
  }
`;

export function Hero3DBackground({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | undefined;

    import("three").then((three) => {
      if (disposed || !mount || !container) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new three.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";

      mount.innerHTML = "";
      mount.appendChild(renderer.domElement);

      const scene = new three.Scene();

      const rect = container.getBoundingClientRect();
      const aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
      const camera = new three.PerspectiveCamera(42, aspect, 0.1, 100);
      const baseCamPos = new three.Vector3(0.2, -0.1, 11.4);
      const lookTarget = new three.Vector3(1.1, -0.2, -1.0);
      camera.position.copy(baseCamPos);
      camera.lookAt(lookTarget);

      function updateSize() {
        if (!container) return;
        const r = container.getBoundingClientRect();
        const w = Math.max(1, Math.floor(r.width));
        const h = Math.max(1, Math.floor(r.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }

      updateSize();
      const ro = new ResizeObserver(updateSize);
      ro.observe(container);

      const uniforms = {
        uTime: { value: 0 },
        uMouseLocal: { value: new three.Vector2(3.0, -0.5) },
        uMouseEnergy: { value: 0 },
        uCameraPos: { value: camera.position.clone() },
        uPointerNdc: { value: new three.Vector2(0.25, 0.1) },
      };

      // High-resolution continuous curved liquid-glass mesh
      const waveGeo = new three.PlaneGeometry(36, 26, 200, 140);
      const waveMat = new three.ShaderMaterial({
        uniforms,
        vertexShader: GLASS_VERTEX_SHADER,
        fragmentShader: GLASS_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: three.DoubleSide,
      });

      const waveMesh = new three.Mesh(waveGeo, waveMat);
      waveMesh.position.set(1.4, -0.3, -1.2);
      waveMesh.rotation.set(-0.56, 0.16, -0.16);
      scene.add(waveMesh);

      // Subtle ambient dust / bokeh shimmer particles near the bottom wave crest & right curve
      const BOKEH_COUNT = 85;
      const bBase = new Float32Array(BOKEH_COUNT * 3);
      const bPos = new Float32Array(BOKEH_COUNT * 3);
      const bSizes = new Float32Array(BOKEH_COUNT);
      const bAlphas = new Float32Array(BOKEH_COUNT);
      const bColors = new Float32Array(BOKEH_COUNT * 3);

      const cSky = new three.Color(0x60a5fa);
      const cCyan = new three.Color(0x38bdf8);
      const cIce = new three.Color(0xf0f9ff);

      for (let i = 0; i < BOKEH_COUNT; i++) {
        // Place along bottom wave crest and sweeping right curve
        const t = Math.random();
        const x = -2.5 + t * 12.0 + (Math.random() - 0.5) * 2.2;
        const y = -3.4 + t * 5.2 + (Math.random() - 0.5) * 1.8;
        const z = -1.2 + Math.random() * 2.6;

        bBase[i * 3] = x;
        bBase[i * 3 + 1] = y;
        bBase[i * 3 + 2] = z;
        bPos[i * 3] = x;
        bPos[i * 3 + 1] = y;
        bPos[i * 3 + 2] = z;

        bSizes[i] = 0.55 + Math.random() * 1.15;
        bAlphas[i] = 0.25 + Math.random() * 0.45;

        const c = i % 3 === 0 ? cIce : i % 3 === 1 ? cCyan : cSky;
        bColors[i * 3] = c.r;
        bColors[i * 3 + 1] = c.g;
        bColors[i * 3 + 2] = c.b;
      }

      const bokehGeo = new three.BufferGeometry();
      const bPosAttr = new three.BufferAttribute(bPos, 3);
      const bAlphaAttr = new three.BufferAttribute(bAlphas, 1);
      bokehGeo.setAttribute("position", bPosAttr);
      bokehGeo.setAttribute("aAlpha", bAlphaAttr);
      bokehGeo.setAttribute("aSize", new three.BufferAttribute(bSizes, 1));
      bokehGeo.setAttribute("aColor", new three.BufferAttribute(bColors, 3));

      const bokehMat = new three.ShaderMaterial({
        vertexShader: BOKEH_VERTEX_SHADER,
        fragmentShader: BOKEH_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const bokehPoints = new three.Points(bokehGeo, bokehMat);
      scene.add(bokehPoints);

      // Raycaster onto curved wave plane for gentle cursor ripple distortion
      const raycaster = new three.Raycaster();
      const ndc = new three.Vector2(0, 0);
      const planeNormal = new three.Vector3(0, 0, 1).applyEuler(waveMesh.rotation);
      const wavePlane = new three.Plane().setFromNormalAndCoplanarPoint(
        planeNormal,
        waveMesh.position
      );
      const hitPoint = new three.Vector3();
      const localHit = new three.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const targetPointerNdc = { x: 0.25, y: 0.1 };
      const targetMouseLocal = { x: 3.0, y: -0.5 };
      let targetEnergy = 0;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 0.95;
        targetCamOffset.y = ny * 0.55;
        targetPointerNdc.x = nx;
        targetPointerNdc.y = ny;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(wavePlane, hitPoint)) {
          localHit.copy(hitPoint);
          waveMesh.worldToLocal(localHit);
          targetMouseLocal.x = localHit.x;
          targetMouseLocal.y = localHit.y;
          targetEnergy = 1.0;
        }
      }

      function handlePointerLeave() {
        targetCamOffset.x = 0;
        targetCamOffset.y = 0;
        targetEnergy = 0;
      }

      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

      setReady(true);
      const startTime = performance.now();

      function animate(now: number) {
        if (disposed) return;
        const elapsed = (now - startTime) * 0.001;
        uniforms.uTime.value = elapsed;

        // Smooth PerspectiveCamera parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);
        uniforms.uCameraPos.value.copy(camera.position);

        uniforms.uMouseLocal.value.x +=
          (targetMouseLocal.x - uniforms.uMouseLocal.value.x) * 0.1;
        uniforms.uMouseLocal.value.y +=
          (targetMouseLocal.y - uniforms.uMouseLocal.value.y) * 0.1;
        uniforms.uPointerNdc.value.x +=
          (targetPointerNdc.x - uniforms.uPointerNdc.value.x) * 0.08;
        uniforms.uPointerNdc.value.y +=
          (targetPointerNdc.y - uniforms.uPointerNdc.value.y) * 0.08;
        uniforms.uMouseEnergy.value +=
          (targetEnergy - uniforms.uMouseEnergy.value) * 0.08;
        targetEnergy *= 0.985;

        // Gentle ambient bokeh shimmer drift
        for (let i = 0; i < BOKEH_COUNT; i++) {
          bPos[i * 3] = bBase[i * 3] + Math.sin(elapsed * 0.45 + i) * 0.25;
          bPos[i * 3 + 1] = bBase[i * 3 + 1] + Math.cos(elapsed * 0.55 + i * 0.7) * 0.22;
          bAlphas[i] = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + i * 1.3));
        }
        bPosAttr.needsUpdate = true;
        bAlphaAttr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        waveGeo.dispose();
        waveMat.dispose();
        bokehGeo.dispose();
        bokehMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      };
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupFn?.();
    };
  }, [containerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-white"
    >
      <div
        ref={mountRef}
        className={`h-full w-full transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
