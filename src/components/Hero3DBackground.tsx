import { useEffect, useRef, useState } from "react";

const RIBBON_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uSpeed;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle organic undulation along the 3D ribbon curve
    float wave = sin(uv.x * 6.2831 + uTime * uSpeed + uPhase) * 0.14;
    pos.y += wave;
    pos.z += cos(uv.x * 4.5 - uTime * (uSpeed * 0.7) + uPhase) * 0.10;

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

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Key & rim directional lights for crisp glass volume
    vec3 L1 = normalize(vec3(0.5, 0.8, 0.6));
    vec3 L2 = normalize(vec3(-0.6, -0.3, 0.5));

    float diff = max(dot(N, L1), 0.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    // Flowing pearlescent light-mode gradient along the ribbon
    float flow = fract(vUv.x * 1.4 - uTime * 0.09 + uPhase * 0.25);
    vec3 cIce   = vec3(0.941, 0.976, 1.000); // #f0f9ff
    vec3 cCyan  = vec3(0.220, 0.741, 0.973); // #38bdf8
    vec3 cSky   = vec3(0.376, 0.647, 0.980); // #60a5fa
    vec3 cRoyal = vec3(0.145, 0.388, 0.922); // #2563eb

    vec3 grad = mix(cIce, cCyan, smoothstep(0.0, 0.35, flow));
    grad = mix(grad, cSky, smoothstep(0.30, 0.65, flow));
    grad = mix(grad, cRoyal, smoothstep(0.60, 0.85, flow) * 0.65);
    grad = mix(grad, cIce, smoothstep(0.80, 1.0, flow));

    // Subtle iridescent ribbon sheen & glossy Fresnel rim
    vec3 col = grad * (0.68 + 0.35 * diff);
    col += cCyan * max(dot(N, L2), 0.0) * 0.22;
    col = mix(col, vec3(1.0), fresnel * 0.72);
    col += vec3(1.0) * spec * 0.88;

    // Taper smoothly at both ends of the ribbon tube
    float endFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
    // Keep left headline area softer & airy
    float leftSoft = smoothstep(-7.5, 2.0, vWorldPos.x);
    float alpha = uOpacity * endFade * (0.38 + 0.62 * leftSoft) * (0.55 + 0.45 * fresnel);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

const BEAM_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    // Soft Gaussian beam profile across width & gentle fade along length
    float center = exp(-pow((vUv.x - 0.5) * 3.1, 2.0));
    float lengthFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
    float pulse = 0.78 + 0.22 * sin(uTime * 0.65 + uPhase);
    float alpha = center * lengthFade * uOpacity * pulse;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.6));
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
      const baseCamPos = new THREE.Vector3(0, 0.2, 12.2);
      const lookTarget = new THREE.Vector3(0.8, -0.1, 0);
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

      // Lighting for 3D translucent glass prisms/orbs
      const ambientLight = new THREE.AmbientLight(0xe0f2fe, 1.5);
      scene.add(ambientLight);
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
      keyLight.position.set(6, 9, 8);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.6);
      rimLight.position.set(-7, -4, 4);
      scene.add(rimLight);

      // 1. Volumetric Diagonal God Rays / Light Beams behind ribbons
      const beamGroup = new THREE.Group();
      const beamGeo = new THREE.PlaneGeometry(4.8, 22);
      const beamConfigs = [
        { x: 1.5, y: 1.2, z: -5.5, rotZ: -0.58, color: 0xbae6fd, opacity: 0.38, phase: 0.0 },
        { x: 4.8, y: 0.5, z: -4.2, rotZ: -0.52, color: 0x93c5fd, opacity: 0.32, phase: 1.7 },
        { x: -1.8, y: 1.8, z: -6.2, rotZ: -0.62, color: 0xe0f2fe, opacity: 0.34, phase: 3.1 },
        { x: 7.4, y: -0.4, z: -3.5, rotZ: -0.48, color: 0x7dd3fc, opacity: 0.28, phase: 4.5 },
      ];
      const beamMaterials: InstanceType<typeof THREE.ShaderMaterial>[] = [];

      beamConfigs.forEach((cfg) => {
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: cfg.phase },
            uOpacity: { value: cfg.opacity },
            uColor: { value: new THREE.Color(cfg.color) },
          },
          vertexShader: BEAM_VERTEX_SHADER,
          fragmentShader: BEAM_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        beamMaterials.push(mat);

        const mesh = new THREE.Mesh(beamGeo, mat);
        mesh.position.set(cfg.x, cfg.y, cfg.z);
        mesh.rotation.z = cfg.rotZ;
        beamGroup.add(mesh);
      });
      scene.add(beamGroup);

      // 2. Five Sweeping 3D Volumetric Glass Ribbons
      const ribbonDefs = [
        {
          radius: 0.52,
          phase: 0.0,
          speed: 0.65,
          opacity: 0.78,
          scaleY: 0.26,
          points: [
            new THREE.Vector3(-9.5, -3.4, -4.5),
            new THREE.Vector3(-3.0, -1.9, -2.0),
            new THREE.Vector3(2.8, -0.4, 0.8),
            new THREE.Vector3(7.4, 1.5, -1.2),
            new THREE.Vector3(12.2, 3.6, -3.8),
          ],
        },
        {
          radius: 0.42,
          phase: 1.4,
          speed: 0.55,
          opacity: 0.72,
          scaleY: 0.24,
          points: [
            new THREE.Vector3(-8.5, 2.8, -5.2),
            new THREE.Vector3(-1.8, 1.3, -2.6),
            new THREE.Vector3(3.6, -0.9, 1.4),
            new THREE.Vector3(8.5, -2.4, -0.8),
            new THREE.Vector3(12.8, -1.2, -3.6),
          ],
        },
        {
          radius: 0.62,
          phase: 2.6,
          speed: 0.48,
          opacity: 0.62,
          scaleY: 0.22,
          points: [
            new THREE.Vector3(-6.0, -4.2, -3.2),
            new THREE.Vector3(0.4, -2.6, -0.6),
            new THREE.Vector3(5.2, -0.8, 1.9),
            new THREE.Vector3(9.4, 1.9, 0.2),
            new THREE.Vector3(13.2, 4.2, -2.4),
          ],
        },
        {
          radius: 0.34,
          phase: 3.9,
          speed: 0.72,
          opacity: 0.82,
          scaleY: 0.28,
          points: [
            new THREE.Vector3(-4.0, 3.9, -4.8),
            new THREE.Vector3(1.8, 2.6, -1.5),
            new THREE.Vector3(6.2, 1.0, 1.6),
            new THREE.Vector3(10.0, -0.6, 0.4),
            new THREE.Vector3(13.4, -2.8, -2.6),
          ],
        },
        {
          radius: 0.28,
          phase: 5.1,
          speed: 0.8,
          opacity: 0.7,
          scaleY: 0.25,
          points: [
            new THREE.Vector3(-10.5, -0.8, -5.8),
            new THREE.Vector3(-3.5, -2.8, -3.0),
            new THREE.Vector3(2.2, -3.2, -0.5),
            new THREE.Vector3(7.6, -1.8, 1.1),
            new THREE.Vector3(12.5, 0.6, -1.8),
          ],
        },
      ];

      const ribbonGeos: InstanceType<typeof THREE.TubeGeometry>[] = [];
      const ribbonMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
      const ribbonMeshes: { mesh: InstanceType<typeof THREE.Mesh>; baseY: number; phase: number }[] = [];

      ribbonDefs.forEach((def) => {
        const curve = new THREE.CatmullRomCurve3(def.points);
        const geo = new THREE.TubeGeometry(curve, 140, def.radius, 24, false);
        ribbonGeos.push(geo);

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: def.phase },
            uSpeed: { value: def.speed },
            uOpacity: { value: def.opacity },
            uCameraPos: { value: camera.position.clone() },
          },
          vertexShader: RIBBON_VERTEX_SHADER,
          fragmentShader: RIBBON_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        ribbonMats.push(mat);

        const mesh = new THREE.Mesh(geo, mat);
        // Flatten circular tube into a wide sculpted architectural ribbon
        mesh.scale.set(1, def.scaleY, 1.55);
        scene.add(mesh);
        ribbonMeshes.push({ mesh, baseY: mesh.position.y, phase: def.phase });
      });

      // 3. Ambient Floating 3D Glass Prisms & Orbs at varying Z-depths
      const orbGeo = new THREE.IcosahedronGeometry(0.42, 2);
      const prismGeo = new THREE.OctahedronGeometry(0.46, 0);

      const orbMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.12,
        roughness: 0.12,
        metalness: 0.05,
        transmission: 0.65,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });

      const prismMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        emissive: 0x2563eb,
        emissiveIntensity: 0.1,
        roughness: 0.16,
        metalness: 0.08,
        transparent: true,
        opacity: 0.58,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      });

      const floatingItems: {
        mesh: InstanceType<typeof THREE.Mesh>;
        basePos: InstanceType<typeof THREE.Vector3>;
        speed: number;
        phase: number;
      }[] = [];

      const itemCoords = [
        { x: 5.8, y: 2.6, z: 1.8, scale: 1.15, isPrism: true },
        { x: 8.2, y: -1.8, z: 2.4, scale: 0.9, isPrism: false },
        { x: 2.2, y: 3.1, z: -1.5, scale: 0.75, isPrism: false },
        { x: 3.6, y: -2.8, z: 1.2, scale: 1.0, isPrism: true },
        { x: 9.6, y: 1.4, z: -2.2, scale: 1.25, isPrism: false },
        { x: -1.2, y: -2.9, z: -2.8, scale: 0.65, isPrism: false },
        { x: 6.4, y: 0.3, z: -3.6, scale: 0.85, isPrism: true },
        { x: 1.1, y: 0.9, z: 2.8, scale: 0.55, isPrism: false },
        { x: 4.5, y: 2.2, z: -4.2, scale: 1.1, isPrism: true },
        { x: -4.8, y: 2.6, z: -3.8, scale: 0.6, isPrism: false },
      ];

      itemCoords.forEach((cfg, idx) => {
        const mesh = new THREE.Mesh(
          cfg.isPrism ? prismGeo : orbGeo,
          cfg.isPrism ? prismMaterial : orbMaterial
        );
        mesh.position.set(cfg.x, cfg.y, cfg.z);
        mesh.scale.setScalar(cfg.scale);
        scene.add(mesh);
        floatingItems.push({
          mesh,
          basePos: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
          speed: 0.45 + (idx % 4) * 0.14,
          phase: idx * 0.9,
        });
      });

      // Pointer parallax + 3D cursor repulsion state
      const targetCamOffset = { x: 0, y: 0 };
      const pointerWorld = new THREE.Vector3(4, 0, 0);
      let pointerActive = false;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.15;
        targetCamOffset.y = ny * 0.65;

        // Map cursor into front 3D space for gentle prism repulsion
        pointerWorld.set(nx * 7.5, ny * 4.2, 1.5);
        pointerActive = true;
      }

      function handlePointerLeave() {
        targetCamOffset.x = 0;
        targetCamOffset.y = 0;
        pointerActive = false;
      }

      container.addEventListener("pointermove", handlePointerMove, { passive: true });
      container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

      setReady(true);
      const startTime = performance.now();

      function animate(now: number) {
        if (disposed) return;
        const elapsed = (now - startTime) * 0.001;

        // Smooth 3D PerspectiveCamera parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.05;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.05;
        camera.lookAt(lookTarget);

        // Animate ribbons
        ribbonMats.forEach((mat) => {
          mat.uniforms.uTime.value = elapsed;
          mat.uniforms.uCameraPos.value.copy(camera.position);
        });
        ribbonMeshes.forEach((item, idx) => {
          item.mesh.position.y = item.baseY + Math.sin(elapsed * 0.55 + item.phase) * 0.18;
          item.mesh.rotation.z = Math.sin(elapsed * 0.25 + idx) * 0.025;
        });

        // Animate volumetric light beams
        beamMaterials.forEach((mat) => {
          mat.uniforms.uTime.value = elapsed;
        });
        beamGroup.position.x = Math.sin(elapsed * 0.22) * 0.35;

        // Animate floating 3D prisms & orbs with subtle cursor repulsion
        floatingItems.forEach((item) => {
          const driftX = Math.cos(elapsed * item.speed * 0.7 + item.phase) * 0.24;
          const driftY = Math.sin(elapsed * item.speed + item.phase) * 0.32;
          let targetX = item.basePos.x + driftX;
          let targetY = item.basePos.y + driftY;

          if (pointerActive) {
            const dx = targetX - pointerWorld.x;
            const dy = targetY - pointerWorld.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 4.2 && dist > 0.01) {
              const force = (1 - dist / 4.2) * 0.95;
              targetX += (dx / dist) * force;
              targetY += (dy / dist) * force;
            }
          }

          item.mesh.position.x += (targetX - item.mesh.position.x) * 0.06;
          item.mesh.position.y += (targetY - item.mesh.position.y) * 0.06;
          item.mesh.rotation.x = elapsed * 0.35 + item.phase;
          item.mesh.rotation.y = elapsed * 0.45 + item.phase;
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
        beamGeo.dispose();
        beamMaterials.forEach((m) => m.dispose());
        ribbonGeos.forEach((g) => g.dispose());
        ribbonMats.forEach((m) => m.dispose());
        orbGeo.dispose();
        prismGeo.dispose();
        orbMaterial.dispose();
        prismMaterial.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#eff6ff_48%,#dbeafe_100%)]"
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
