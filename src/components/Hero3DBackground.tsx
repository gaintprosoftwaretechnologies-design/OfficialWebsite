import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

const RIBBON_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uTwistAmp;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle living breath & subtle pointer-driven twist wave along the ribbon
    float breath = sin(uv.x * 5.0 - uTime * 0.85 + uPhase) * 0.08;
    float pointerWave = sin(uv.x * 3.5 + uPointer.x * 1.4) * uTwistAmp * 0.06;
    pos += normal * (breath + pointerWave);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const RIBBON_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  uniform vec3 uCameraPos;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;

  void main() {
    // Double-sided normal for twisted 3D ribbon folds
    vec3 N = normalize(vNormalWorld);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Dynamic studio lights shifting subtly with mouse pointer
    vec3 L1 = normalize(vec3(0.55 + uPointer.x * 0.35, 0.82 + uPointer.y * 0.25, 0.65));
    vec3 L2 = normalize(vec3(-0.65, 0.30, 0.55));

    float diff = max(dot(N, L1), 0.0);
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    // Sharp anisotropic-style specular highlights along twisted folds
    float specSharp = pow(max(dot(N, H1), 0.0), 72.0);
    float specBroad = pow(max(dot(N, H1), 0.0), 16.0);
    float specRim   = pow(max(dot(N, H2), 0.0), 28.0);

    // Razor-sharp Fresnel rim highlights along curved edges
    float fresnel = pow(1.0 - abs(dot(N, V)), 3.0);

    // Distance from ribbon centerline (0 at center, 1 at outer edges)
    float edgeDist = abs(vUv.y - 0.5) * 2.0;
    float edgeLine = smoothstep(0.76, 0.98, edgeDist);

    // Fine internal longitudinal spun-glass / optical fibre streaks flowing along UV.x
    float flowU = vUv.x * 6.0 - uTime * 0.55 + uPhase;
    float streak1 = pow(0.5 + 0.5 * sin(vUv.y * 46.0 + sin(flowU) * 1.6), 4.0);
    float streak2 = pow(0.5 + 0.5 * sin(vUv.y * 92.0 - cos(flowU * 1.3) * 1.2), 6.0);
    float streaks = clamp(streak1 * 0.65 + streak2 * 0.55, 0.0, 1.0);

    // Crisp brand palette: Royal Blue, Rich Cobalt, Sky Blue, Icy Cyan, Bright Pearl White
    vec3 cCobalt = vec3(0.114, 0.306, 0.847); // #1d4ed8
    vec3 cRoyal  = vec3(0.145, 0.388, 0.922); // #2563eb
    vec3 cSky    = vec3(0.220, 0.741, 0.973); // #38bdf8
    vec3 cIce    = vec3(0.729, 0.902, 0.992); // #bae6fd
    vec3 cWhite  = vec3(1.000, 1.000, 1.000); // #ffffff

    float colorWave = 0.5 + 0.5 * sin(vUv.x * 4.2 - uTime * 0.4 + uPhase);
    vec3 baseCol = mix(cCobalt, cRoyal, colorWave);
    baseCol = mix(baseCol, cSky, smoothstep(0.25, 0.85, diff) * 0.75);

    // Add crisp internal optical fibre streaks
    vec3 col = mix(baseCol, cIce, streaks * 0.62);
    col = mix(col, cWhite, streaks * specBroad * 0.65);

    // Sharp specular highlights & razor-sharp Fresnel/edge white-cyan rim
    col += cIce * specBroad * 0.38;
    col += cWhite * specSharp * 1.15;
    col += cSky * specRim * 0.35;
    col = mix(col, mix(cIce, cWhite, 0.65), clamp(fresnel * 0.78 + edgeLine * 0.82, 0.0, 1.0));

    // Taper cleanly at ribbon endpoints
    float endFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));

    // Keep left side behind headline/subcopy/buttons 100% clean white
    float leftFade = smoothstep(-5.8, 1.2, vWorldPos.x);

    // Glass alpha: crisp edges & streaks, translucent interior so overlaps read clearly
    float glassAlpha = 0.24 + streaks * 0.36 + fresnel * 0.34 + edgeLine * 0.42 + specSharp * 0.4;
    float alpha = uOpacity * endFade * leftFade * clamp(glassAlpha, 0.0, 0.95);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
  }
`;

function buildTwistedRibbonGeometry(
  three: typeof THREE,
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  twistTurns: number,
  phaseOffset: number
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const center = curve.getPointAt(u);

    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Smoothly twist the ribbon cross-section along its length
    const angle = u * twistTurns * Math.PI * 2 + phaseOffset;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Twisted width vector & surface normal
    const widthDir = new three.Vector3()
      .addScaledVector(N, cosA)
      .addScaledVector(B, sinA)
      .normalize();
    const surfNorm = new three.Vector3()
      .addScaledVector(N, -sinA)
      .addScaledVector(B, cosA)
      .normalize();

    // Gentle width taper near ends
    const taper = 0.45 + 0.55 * Math.sin(u * Math.PI);
    const halfW = (width * taper) * 0.5;

    const pLeft = center.clone().addScaledVector(widthDir, -halfW);
    const pRight = center.clone().addScaledVector(widthDir, halfW);

    positions.push(pLeft.x, pLeft.y, pLeft.z);
    positions.push(pRight.x, pRight.y, pRight.z);

    normals.push(surfNorm.x, surfNorm.y, surfNorm.z);
    normals.push(surfNorm.x, surfNorm.y, surfNorm.z);

    uvs.push(u, 0);
    uvs.push(u, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new three.BufferGeometry();
  geo.setAttribute("position", new three.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new three.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new three.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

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
      const baseCamPos = new three.Vector3(0.0, 0.0, 11.8);
      const lookTarget = new three.Vector3(0.8, -0.2, 0.0);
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

      // 7 Sweeping Diagonal S-Curve Spun-Glass Ribbons:
      // Entering top-right -> framing behind right dashboard card -> sweeping along bottom edge
      const ribbonDefs = [
        {
          width: 1.55,
          twist: 0.95,
          phase: 0.0,
          opacity: 0.92,
          points: [
            new three.Vector3(11.5, 5.2, -2.2),
            new three.Vector3(7.4, 2.5, -0.8),
            new three.Vector3(4.8, -0.8, 0.9),
            new three.Vector3(1.2, -3.1, 0.2),
            new three.Vector3(-4.2, -3.9, -1.6),
          ],
        },
        {
          width: 1.25,
          twist: -0.85,
          phase: 1.1,
          opacity: 0.88,
          points: [
            new three.Vector3(12.2, 4.4, -1.2),
            new three.Vector3(8.2, 1.8, 0.4),
            new three.Vector3(5.6, -1.4, 1.4),
            new three.Vector3(2.0, -3.4, 0.6),
            new three.Vector3(-3.5, -4.3, -1.2),
          ],
        },
        {
          width: 1.85,
          twist: 0.72,
          phase: 2.3,
          opacity: 0.82,
          points: [
            new three.Vector3(10.6, 5.6, -3.0),
            new three.Vector3(6.2, 2.9, -1.6),
            new three.Vector3(3.4, -0.3, -0.2),
            new three.Vector3(-0.2, -2.9, -0.8),
            new three.Vector3(-5.0, -3.7, -2.4),
          ],
        },
        {
          width: 0.95,
          twist: 1.25,
          phase: 3.4,
          opacity: 0.94,
          points: [
            new three.Vector3(11.8, 3.6, -0.4),
            new three.Vector3(8.8, 0.6, 1.2),
            new three.Vector3(6.4, -2.2, 1.8),
            new three.Vector3(2.6, -3.8, 1.0),
            new three.Vector3(-2.6, -4.4, -0.8),
          ],
        },
        {
          width: 1.35,
          twist: -1.05,
          phase: 4.5,
          opacity: 0.85,
          points: [
            new three.Vector3(9.8, 5.5, -1.8),
            new three.Vector3(7.0, 3.2, 0.2),
            new three.Vector3(4.2, 0.4, 1.1),
            new three.Vector3(0.8, -2.6, 0.5),
            new three.Vector3(-4.4, -4.0, -1.4),
          ],
        },
        {
          width: 0.78,
          twist: 1.4,
          phase: 5.2,
          opacity: 0.9,
          points: [
            new three.Vector3(12.6, 2.6, -1.0),
            new three.Vector3(9.4, -0.6, 0.6),
            new three.Vector3(6.8, -2.9, 1.3),
            new three.Vector3(3.0, -4.1, 0.4),
            new three.Vector3(-1.8, -4.6, -1.0),
          ],
        },
        {
          width: 1.15,
          twist: -0.78,
          phase: 6.1,
          opacity: 0.78,
          points: [
            new three.Vector3(11.0, 4.9, -3.5),
            new three.Vector3(7.8, 1.4, -2.1),
            new three.Vector3(4.6, -1.6, -0.6),
            new three.Vector3(0.4, -3.5, -1.2),
            new three.Vector3(-5.2, -4.1, -2.8),
          ],
        },
      ];

      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.ShaderMaterial[] = [];
      const meshes: THREE.Mesh[] = [];

      ribbonDefs.forEach((def, idx) => {
        const curve = new three.CatmullRomCurve3(def.points);
        const geo = buildTwistedRibbonGeometry(
          three,
          curve,
          180,
          def.width,
          def.twist,
          def.phase
        );
        geometries.push(geo);

        const mat = new three.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: def.phase },
            uOpacity: { value: def.opacity },
            uTwistAmp: { value: idx % 2 === 0 ? 1.0 : -1.0 },
            uCameraPos: { value: camera.position.clone() },
            uPointer: { value: new three.Vector2(0.2, 0.1) },
          },
          vertexShader: RIBBON_VERTEX_SHADER,
          fragmentShader: RIBBON_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: three.DoubleSide,
        });
        materials.push(mat);

        const mesh = new three.Mesh(geo, mat);
        scene.add(mesh);
        meshes.push(mesh);
      });

      const targetCamOffset = { x: 0, y: 0 };
      const targetPointer = { x: 0.2, y: 0.1 };

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 0.95;
        targetCamOffset.y = ny * 0.55;
        targetPointer.x = nx;
        targetPointer.y = ny;
      }

      function handlePointerLeave() {
        targetCamOffset.x = 0;
        targetCamOffset.y = 0;
        targetPointer.x = 0.2;
        targetPointer.y = 0.1;
      }

      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

      setReady(true);
      const startTime = performance.now();

      function animate(now: number) {
        if (disposed) return;
        const elapsed = (now - startTime) * 0.001;

        // Smooth PerspectiveCamera 3D parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);

        materials.forEach((mat) => {
          mat.uniforms.uTime.value = elapsed;
          mat.uniforms.uCameraPos.value.copy(camera.position);
          mat.uniforms.uPointer.value.x +=
            (targetPointer.x - mat.uniforms.uPointer.value.x) * 0.06;
          mat.uniforms.uPointer.value.y +=
            (targetPointer.y - mat.uniforms.uPointer.value.y) * 0.06;
        });

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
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
