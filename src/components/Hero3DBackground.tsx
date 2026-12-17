import { useEffect, useRef, useState } from "react";

const TERRAIN_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouseXZ;
  uniform float uMouseEnergy;
  uniform vec3 uCameraPos;
  uniform float uPointScale;

  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vCursorGlow;
  varying float vDist;

  // Precision ArcGIS-inspired rolling digital elevation contours
  float terrainElevation(vec2 xz, float t) {
    float h = 0.0;
    h += sin(xz.x * 0.28 + t * 0.42) * cos(xz.y * 0.24 - t * 0.32) * 0.72;
    h += sin((xz.x * 0.42 - xz.y * 0.36) + t * 0.55) * 0.34;
    h += cos(xz.x * 0.78 + xz.y * 0.68 - t * 0.68) * 0.14;
    return h;
  }

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    float baseH = terrainElevation(worldPos.xz, uTime);

    // Crisp 3D elevation ripple under cursor
    float dCursor = length(worldPos.xz - uMouseXZ);
    float cursorLift = exp(-dCursor * 0.42) * uMouseEnergy * 0.95;
    float cursorRipple = sin(dCursor * 2.8 - uTime * 4.2) * exp(-dCursor * 0.35) * uMouseEnergy * 0.22;

    float totalH = baseH + cursorLift + cursorRipple;
    worldPos.y += totalH;

    vWorldPos = worldPos.xyz;
    vElevation = totalH;
    vCursorGlow = exp(-dCursor * 0.45) * uMouseEnergy;
    vDist = length(uCameraPos - worldPos.xyz);

    vec4 mvPos = viewMatrix * worldPos;
    gl_PointSize = clamp((uPointScale / max(-mvPos.z, 1.0)) * (1.0 + vCursorGlow * 0.9), 1.5, 7.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GRID_FRAGMENT_SHADER = `
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vCursorGlow;
  varying float vDist;

  void main() {
    // Restrained brand-blue + slate palette
    vec3 cSlate = vec3(0.580, 0.639, 0.722); // #94a3b8 slate-blue
    vec3 cDeep  = vec3(0.392, 0.455, 0.545); // #64748b slate
    vec3 cSky   = vec3(0.220, 0.741, 0.973); // #38bdf8 sky blue
    vec3 cRoyal = vec3(0.145, 0.388, 0.922); // #2563eb royal blue

    float peak = smoothstep(-0.2, 0.95, vElevation);
    vec3 col = mix(cSlate, cDeep, 0.35);
    col = mix(col, cSky, peak * 0.65);
    col = mix(col, cRoyal, clamp(peak * 0.55 + vCursorGlow * 0.85, 0.0, 1.0));

    // Fade far-left behind headline/subcopy/trust badges & distant horizon cleanly into white
    float leftFade = smoothstep(-7.5, 2.5, vWorldPos.x);
    float horizonFade = 1.0 - smoothstep(11.0, 24.0, vDist);
    float nearFade = smoothstep(2.5, 5.5, vDist);

    float alpha = (0.14 + peak * 0.16 + vCursorGlow * 0.36) * leftFade * horizonFade * nearFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.55));
  }
`;

const DOT_FRAGMENT_SHADER = `
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vCursorGlow;
  varying float vDist;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float dotMask = smoothstep(0.46, 0.14, d);

    vec3 cSlate = vec3(0.580, 0.639, 0.722); // #94a3b8
    vec3 cSky   = vec3(0.220, 0.741, 0.973); // #38bdf8
    vec3 cRoyal = vec3(0.145, 0.388, 0.922); // #2563eb

    float peak = smoothstep(-0.1, 0.95, vElevation);
    vec3 col = mix(cSlate, cSky, peak * 0.75);
    col = mix(col, cRoyal, clamp(peak * 0.6 + vCursorGlow * 0.9, 0.0, 1.0));

    float leftFade = smoothstep(-7.5, 2.5, vWorldPos.x);
    float horizonFade = 1.0 - smoothstep(10.5, 23.0, vDist);
    float nearFade = smoothstep(2.5, 5.5, vDist);

    float alpha = dotMask * (0.24 + peak * 0.32 + vCursorGlow * 0.52) * leftFade * horizonFade * nearFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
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

    import("three").then((THREE) => {
      if (disposed || !mount || !container) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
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

      const scene = new THREE.Scene();

      const rect = container.getBoundingClientRect();
      const aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
      const camera = new THREE.PerspectiveCamera(44, aspect, 0.1, 100);
      const baseCamPos = new THREE.Vector3(0.4, 3.6, 9.6);
      const lookTarget = new THREE.Vector3(0.8, -0.35, -3.0);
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

      const sharedUniforms = {
        uTime: { value: 0 },
        uMouseXZ: { value: new THREE.Vector2(3.0, -2.0) },
        uMouseEnergy: { value: 0 },
        uCameraPos: { value: camera.position.clone() },
        uPointScale: { value: 42.0 * dpr },
      };

      // Precision 3D Topographic Terrain Geometry
      const terrainGeo = new THREE.PlaneGeometry(36, 24, 92, 62);
      terrainGeo.rotateX(-Math.PI / 2);

      // 1. Razor-sharp architectural wireframe grid
      const gridMat = new THREE.ShaderMaterial({
        uniforms: sharedUniforms,
        vertexShader: TERRAIN_VERTEX_SHADER,
        fragmentShader: GRID_FRAGMENT_SHADER,
        transparent: true,
        wireframe: true,
        depthWrite: false,
      });
      const gridMesh = new THREE.Mesh(terrainGeo, gridMat);
      gridMesh.position.set(1.2, -1.1, -2.4);
      scene.add(gridMesh);

      // 2. Crisp glowing micro-dots at grid vertices
      const dotsMat = new THREE.ShaderMaterial({
        uniforms: sharedUniforms,
        vertexShader: TERRAIN_VERTEX_SHADER,
        fragmentShader: DOT_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });
      const dotsMesh = new THREE.Points(terrainGeo, dotsMat);
      dotsMesh.position.set(1.2, -1.09, -2.4);
      scene.add(dotsMesh);

      // Raycaster onto horizontal terrain plane for 3D elevation ripple
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2(0, 0);
      const terrainPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.1);
      const hitPoint = new THREE.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const targetMouseXZ = { x: 3.0, z: -2.0 };
      let targetEnergy = 0;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 0.95;
        targetCamOffset.y = ny * 0.45;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(terrainPlane, hitPoint)) {
          targetMouseXZ.x = hitPoint.x;
          targetMouseXZ.z = hitPoint.z;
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
        sharedUniforms.uTime.value = elapsed;

        // Smooth 3D PerspectiveCamera parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);
        sharedUniforms.uCameraPos.value.copy(camera.position);

        // Smooth cursor elevation tracking
        sharedUniforms.uMouseXZ.value.x +=
          (targetMouseXZ.x - sharedUniforms.uMouseXZ.value.x) * 0.12;
        sharedUniforms.uMouseXZ.value.y +=
          (targetMouseXZ.z - sharedUniforms.uMouseXZ.value.y) * 0.12;
        sharedUniforms.uMouseEnergy.value +=
          (targetEnergy - sharedUniforms.uMouseEnergy.value) * 0.08;
        targetEnergy *= 0.985;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        terrainGeo.dispose();
        gridMat.dispose();
        dotsMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f0f7ff_55%,#e0f2fe_100%)]"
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
