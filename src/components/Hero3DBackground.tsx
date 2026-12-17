import { useEffect, useRef, useState } from "react";

const WAVE_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse3D;
  uniform float uMouseEnergy;

  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vElevation;

  float waveHeight(vec2 xz, float t) {
    float h = 0.0;
    // Primary rolling 3D ocean swells
    h += sin(xz.x * 0.36 + t * 0.85) * cos(xz.y * 0.28 + t * 0.55) * 0.78;
    // Secondary diagonal wave crests
    h += sin((xz.x * 0.52 - xz.y * 0.44) + t * 1.15) * 0.38;
    // Fine surface undulation
    h += cos(xz.x * 1.05 + xz.y * 0.85 - t * 1.45) * 0.16;

    // Interactive 3D ripple from raycasted cursor point
    float dist = length(xz - uMouse3D);
    float ripple = sin(dist * 3.2 - t * 5.2) * exp(-dist * 0.38) * uMouseEnergy * 0.85;
    return h + ripple;
  }

  void main() {
    vec4 worldBase = modelMatrix * vec4(position, 1.0);
    vec2 xz = worldBase.xz;

    float h = waveHeight(xz, uTime);
    float eps = 0.12;
    float hx = waveHeight(xz + vec2(eps, 0.0), uTime);
    float hz = waveHeight(xz + vec2(0.0, eps), uTime);

    worldBase.y += h;

    vElevation = h;
    vWorldPos = worldBase.xyz;
    vNormalDir = normalize(vec3(h - hx, eps, h - hz));

    gl_Position = projectionMatrix * viewMatrix * worldBase;
  }
`;

const WAVE_FRAGMENT_SHADER = `
  uniform vec3 uCameraPos;
  uniform float uTime;

  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vElevation;

  void main() {
    vec3 N = normalize(vNormalDir);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Key sun/sky light & cool fill light
    vec3 L1 = normalize(vec3(0.45, 0.78, 0.42));
    vec3 L2 = normalize(vec3(-0.6, 0.45, -0.5));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Vibrant light-mode glossy 3D glass-wave palette
    vec3 cTrough = vec3(0.145, 0.388, 0.922);  // #2563eb royal blue
    vec3 cMid    = vec3(0.376, 0.647, 0.980);  // #60a5fa sky blue
    vec3 cCrest  = vec3(0.220, 0.741, 0.973);  // #38bdf8 glossy cyan
    vec3 cIce    = vec3(0.937, 0.969, 1.000);  // #eff7ff ice highlight
    vec3 cFog    = vec3(0.937, 0.965, 1.000);  // #eff6ff horizon fade

    float heightFactor = smoothstep(-0.95, 0.95, vElevation);
    vec3 baseCol = mix(cTrough, cMid, smoothstep(0.0, 0.65, heightFactor));
    baseCol = mix(baseCol, cCrest, smoothstep(0.45, 1.0, heightFactor) * 0.75);

    // Apply 3D diffuse shading, Fresnel sky reflection & crisp specular glints
    vec3 col = baseCol * (0.55 + 0.45 * diff1) + cCrest * diff2 * 0.18;
    col = mix(col, cIce, fresnel * 0.65);
    col += vec3(1.0) * spec * 0.82;

    // Gentle left-side lightness so hero headline stays crisp, richer 3D color on right/center
    float leftSoft = smoothstep(-10.0, 3.0, vWorldPos.x);
    col = mix(mix(col, cIce, 0.55), col, leftSoft);

    // Smooth 3D horizon & near-edge fade
    float dist = length(uCameraPos - vWorldPos);
    float fogFactor = smoothstep(8.0, 26.0, dist);
    col = mix(col, cFog, fogFactor);

    float alpha = (1.0 - smoothstep(14.0, 25.0, dist)) * (0.42 + 0.38 * leftSoft);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
  }
`;

const WIRE_FRAGMENT_SHADER = `
  uniform vec3 uCameraPos;
  varying vec3 vWorldPos;
  varying float vElevation;

  void main() {
    float dist = length(uCameraPos - vWorldPos);
    float fade = (1.0 - smoothstep(7.0, 22.0, dist));
    float leftSoft = smoothstep(-9.0, 4.0, vWorldPos.x);
    vec3 col = mix(vec3(0.220, 0.741, 0.973), vec3(0.145, 0.388, 0.922), smoothstep(-0.6, 0.8, vElevation));
    gl_FragColor = vec4(col, fade * (0.08 + 0.14 * leftSoft));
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
      const camera = new THREE.PerspectiveCamera(46, aspect, 0.1, 100);
      const baseCamPos = new THREE.Vector3(0, 3.8, 9.2);
      const lookTarget = new THREE.Vector3(0, 0.1, -3.5);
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

      // Shared uniforms for the 3D wave surface and wireframe contour layer
      const uniforms = {
        uTime: { value: 0 },
        uMouse3D: { value: new THREE.Vector2(2.5, -1.5) },
        uMouseEnergy: { value: 0 },
        uCameraPos: { value: camera.position.clone() },
      };

      // High-segment 3D ocean/wave geometry tilted into horizon
      const waveGeo = new THREE.PlaneGeometry(38, 26, 150, 100);
      waveGeo.rotateX(-Math.PI / 2);

      const waveMat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: WAVE_VERTEX_SHADER,
        fragmentShader: WAVE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const waveMesh = new THREE.Mesh(waveGeo, waveMat);
      waveMesh.position.set(0, -0.75, -2.5);
      scene.add(waveMesh);

      // Subtle architectural 3D wireframe contour layer floating just above wave surface
      const wireMat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: WAVE_VERTEX_SHADER,
        fragmentShader: WIRE_FRAGMENT_SHADER,
        transparent: true,
        wireframe: true,
        depthWrite: false,
      });
      const wireMesh = new THREE.Mesh(waveGeo, wireMat);
      wireMesh.position.set(0, -0.71, -2.5);
      scene.add(wireMesh);

      // Subtle floating 3D luminous particles in depth above the waves
      const particleCount = 140;
      const pPositions = new Float32Array(particleCount * 3);
      const pSpeeds = new Float32Array(particleCount);
      for (let i = 0; i < particleCount; i++) {
        pPositions[i * 3] = (Math.random() - 0.5) * 26;
        pPositions[i * 3 + 1] = Math.random() * 4.5 - 0.2;
        pPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2.0;
        pSpeeds[i] = 0.25 + Math.random() * 0.55;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.085,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      // 3D Raycaster onto horizontal wave plane for real 3D cursor ripples
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2(0, 0);
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.75);
      const hitPoint = new THREE.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const targetMouse3D = { x: 2.5, z: -1.5 };
      let targetEnergy = 0;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.1;
        targetCamOffset.y = ny * 0.55;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          targetMouse3D.x = hitPoint.x;
          targetMouse3D.z = hitPoint.z;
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

        // Smooth 3D PerspectiveCamera parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.05;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.05;
        camera.lookAt(lookTarget);
        uniforms.uCameraPos.value.copy(camera.position);

        // Smooth 3D cursor ripple tracking
        uniforms.uMouse3D.value.x += (targetMouse3D.x - uniforms.uMouse3D.value.x) * 0.12;
        uniforms.uMouse3D.value.y += (targetMouse3D.z - uniforms.uMouse3D.value.y) * 0.12;
        uniforms.uMouseEnergy.value += (targetEnergy - uniforms.uMouseEnergy.value) * 0.08;
        targetEnergy *= 0.985;

        // Gentle 3D particle drift
        const posAttr = pGeo.getAttribute("position");
        for (let i = 0; i < particleCount; i++) {
          let py = posAttr.getY(i) + Math.sin(elapsed * pSpeeds[i] + i) * 0.0025;
          if (py > 4.6) py = 0.0;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;
        particles.rotation.y = elapsed * 0.02;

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
        wireMat.dispose();
        pGeo.dispose();
        pMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#f8fbff_0%,#e8f2fe_45%,#dbeafe_100%)]"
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
