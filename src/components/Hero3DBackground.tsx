import { useEffect, useRef, useState } from "react";

const AURORA_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uLayerOffset;
  uniform vec2 uMouseLocal;
  uniform float uMouseEnergy;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vCrest;

  float ribbonFlow(vec2 p, float t, float offset) {
    // Diagonal cascading current flowing from top-right toward bottom-left/center
    float diag = p.x * 0.42 + p.y * 0.54;
    float crossDiag = p.x * -0.30 + p.y * 0.46;

    float w1 = sin(diag * 1.15 + t * 0.95 + offset) * 0.92;
    float w2 = cos(crossDiag * 1.45 - t * 0.72 + offset * 1.4) * 0.48;
    float w3 = sin((p.x * 0.75 - p.y * 0.25) + t * 1.25 + offset) * 0.24;

    // Tactile cursor fluid distortion
    float d = length(p - uMouseLocal);
    float push = sin(d * 2.6 - t * 4.8) * exp(-d * 0.30) * uMouseEnergy * 0.85;
    float lift = exp(-d * 0.38) * uMouseEnergy * 0.65;

    return w1 + w2 + w3 + push + lift;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float h = ribbonFlow(pos.xy, uTime, uLayerOffset);
    float eps = 0.09;
    float hx = ribbonFlow(pos.xy + vec2(eps, 0.0), uTime, uLayerOffset);
    float hy = ribbonFlow(pos.xy + vec2(0.0, eps), uTime, uLayerOffset);

    pos.z += h;

    vec3 localN = normalize(vec3(h - hx, h - hy, eps));
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);

    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * localN);
    vCrest = smoothstep(-0.6, 1.35, h);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const AURORA_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uLayerOpacity;
  uniform vec3 uCameraPos;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying float vCrest;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCameraPos - vWorldPos);

    vec3 L1 = normalize(vec3(0.55, 0.72, 0.58));
    vec3 H = normalize(L1 + V);

    float diff = max(dot(N, L1), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 34.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Vibrant royal blue (#2563eb), bright cyan (#38bdf8), light sky blue & pearl-white caustics
    vec3 cRoyal = vec3(0.145, 0.388, 0.922); // #2563eb
    vec3 cCyan  = vec3(0.220, 0.741, 0.973); // #38bdf8
    vec3 cSky   = vec3(0.749, 0.898, 1.000); // light sky blue
    vec3 cPearl = vec3(0.969, 0.988, 1.000); // pearl-white caustic

    // Rolling caustic band across the diagonal ribbon
    float causticBand = pow(0.5 + 0.5 * sin(vUv.y * 10.0 - uTime * 1.1 + vCrest * 3.5), 3.0);

    vec3 col = mix(cRoyal, cCyan, smoothstep(0.15, 0.78, vCrest));
    col = mix(col, cSky, causticBand * 0.48);
    col = col * (0.62 + 0.42 * diff);
    col = mix(col, cPearl, clamp(fresnel * 0.65 + spec * 0.85, 0.0, 1.0));

    // Ribbon band mask across vUv.y so each layer reads as a sweeping fluid ribbon
    float bandMask = smoothstep(0.05, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 0.95, vUv.y));
    float endMask = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));

    // Softly fade left side behind headline, subcopy & CTA buttons into clean bright white
    float leftFade = smoothstep(-6.2, 2.4, vWorldPos.x);
    float alpha = uLayerOpacity * bandMask * endMask * leftFade * (0.45 + 0.55 * vCrest);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.84));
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
    float profile = exp(-pow((vUv.x - 0.5) * 3.0, 2.0));
    float lenFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.85 + uPhase);
    gl_FragColor = vec4(uColor, clamp(profile * lenFade * uOpacity * shimmer, 0.0, 0.48));
  }
`;

const STREAM_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp((130.0 / max(-mvPos.z, 1.0)) * aSize, 2.0, 14.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STREAM_FRAGMENT_SHADER = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = exp(-d * 6.0);
    float core = smoothstep(0.24, 0.04, d);
    vec3 col = mix(vColor, vec3(1.0), core * 0.65);
    gl_FragColor = vec4(col, clamp((core + glow * 0.5) * vAlpha, 0.0, 0.9));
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
      const baseCamPos = new THREE.Vector3(0.2, 0.2, 11.4);
      const lookTarget = new THREE.Vector3(1.1, -0.2, -1.2);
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

      // 1. Volumetric Diagonal Light Beams from Top-Right
      const beamGeo = new THREE.PlaneGeometry(4.4, 22);
      const beamConfigs = [
        { x: 4.5, y: 1.5, z: -4.8, rotZ: -0.68, color: 0xbae6fd, opacity: 0.34, phase: 0.0 },
        { x: 6.8, y: 0.4, z: -3.8, rotZ: -0.64, color: 0x7dd3fc, opacity: 0.28, phase: 1.8 },
        { x: 2.0, y: 2.2, z: -5.5, rotZ: -0.72, color: 0xe0f2fe, opacity: 0.30, phase: 3.4 },
      ];
      const beamMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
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
        beamMats.push(mat);
        const beam = new THREE.Mesh(beamGeo, mat);
        beam.position.set(cfg.x, cfg.y, cfg.z);
        beam.rotation.z = cfg.rotZ;
        scene.add(beam);
      });

      // 2. Multi-Layered 3D Flowing Liquid Aurora Ribbon Waves
      const ribbonGeo = new THREE.PlaneGeometry(30, 14, 150, 72);
      const layerDefs = [
        { y: -0.2, z: -2.6, rotX: -0.52, rotY: 0.14, rotZ: 0.32, offset: 0.0, opacity: 0.62 },
        { y: -0.7, z: -1.6, rotX: -0.48, rotY: 0.18, rotZ: 0.26, offset: 2.1, opacity: 0.72 },
        { y: -1.2, z: -0.7, rotX: -0.44, rotY: 0.20, rotZ: 0.20, offset: 4.3, opacity: 0.68 },
      ];

      const auroraMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
      const primaryRibbon = new THREE.Group();
      scene.add(primaryRibbon);

      let rayTargetMesh: InstanceType<typeof THREE.Mesh> | null = null;

      layerDefs.forEach((def, idx) => {
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uLayerOffset: { value: def.offset },
            uLayerOpacity: { value: def.opacity },
            uMouseLocal: { value: new THREE.Vector2(3.0, 0.0) },
            uMouseEnergy: { value: 0 },
            uCameraPos: { value: camera.position.clone() },
          },
          vertexShader: AURORA_VERTEX_SHADER,
          fragmentShader: AURORA_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        auroraMats.push(mat);

        const mesh = new THREE.Mesh(ribbonGeo, mat);
        mesh.position.set(2.2, def.y, def.z);
        mesh.rotation.set(def.rotX, def.rotY, def.rotZ);
        primaryRibbon.add(mesh);

        if (idx === 1) rayTargetMesh = mesh;
      });

      // 3. Flowing Particle Light Streams (top-right -> beneath UI card)
      const STREAM_COUNT = 210;
      const streamProgress = new Float32Array(STREAM_COUNT);
      const streamOffsets = new Float32Array(STREAM_COUNT * 2);
      const streamSpeeds = new Float32Array(STREAM_COUNT);
      const streamPos = new Float32Array(STREAM_COUNT * 3);
      const streamSizes = new Float32Array(STREAM_COUNT);
      const streamAlphas = new Float32Array(STREAM_COUNT);
      const streamColors = new Float32Array(STREAM_COUNT * 3);

      const cRoyal = new THREE.Color(0x2563eb);
      const cCyan = new THREE.Color(0x38bdf8);

      for (let i = 0; i < STREAM_COUNT; i++) {
        streamProgress[i] = Math.random();
        streamOffsets[i * 2] = (Math.random() - 0.5) * 4.2;
        streamOffsets[i * 2 + 1] = (Math.random() - 0.5) * 2.2;
        streamSpeeds[i] = 0.06 + Math.random() * 0.09;
        streamSizes[i] = 0.6 + Math.random() * 0.9;

        const c = i % 3 === 0 ? cRoyal : cCyan;
        streamColors[i * 3] = c.r;
        streamColors[i * 3 + 1] = c.g;
        streamColors[i * 3 + 2] = c.b;
      }

      const streamGeo = new THREE.BufferGeometry();
      const streamPosAttr = new THREE.BufferAttribute(streamPos, 3);
      const streamAlphaAttr = new THREE.BufferAttribute(streamAlphas, 1);
      streamGeo.setAttribute("position", streamPosAttr);
      streamGeo.setAttribute("aAlpha", streamAlphaAttr);
      streamGeo.setAttribute("aSize", new THREE.BufferAttribute(streamSizes, 1));
      streamGeo.setAttribute("aColor", new THREE.BufferAttribute(streamColors, 3));

      const streamMat = new THREE.ShaderMaterial({
        vertexShader: STREAM_VERTEX_SHADER,
        fragmentShader: STREAM_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const streamPoints = new THREE.Points(streamGeo, streamMat);
      scene.add(streamPoints);

      // Raycaster onto mid aurora ribbon plane for tactile cursor distortion
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2(0, 0);
      const hitPlane = new THREE.Plane();
      if (rayTargetMesh) {
        const refMesh = rayTargetMesh as InstanceType<typeof THREE.Mesh>;
        const normal = new THREE.Vector3(0, 0, 1).applyEuler(refMesh.rotation);
        hitPlane.setFromNormalAndCoplanarPoint(normal, refMesh.position);
      } else {
        hitPlane.set(new THREE.Vector3(0, 0, 1), 1.5);
      }
      const hitPoint = new THREE.Vector3();
      const localHit = new THREE.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const targetMouseLocal = { x: 3.0, y: 0.0 };
      let targetEnergy = 0;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.1;
        targetCamOffset.y = ny * 0.6;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (rayTargetMesh && raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          localHit.copy(hitPoint);
          (rayTargetMesh as InstanceType<typeof THREE.Mesh>).worldToLocal(localHit);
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
      let lastTime = performance.now();
      const startTime = lastTime;

      function animate(now: number) {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastTime) * 0.001);
        lastTime = now;
        const elapsed = (now - startTime) * 0.001;

        // Smooth PerspectiveCamera 3D parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);

        // Update liquid aurora layers
        auroraMats.forEach((mat) => {
          mat.uniforms.uTime.value = elapsed;
          mat.uniforms.uCameraPos.value.copy(camera.position);
          mat.uniforms.uMouseLocal.value.x +=
            (targetMouseLocal.x - mat.uniforms.uMouseLocal.value.x) * 0.1;
          mat.uniforms.uMouseLocal.value.y +=
            (targetMouseLocal.y - mat.uniforms.uMouseLocal.value.y) * 0.1;
          mat.uniforms.uMouseEnergy.value +=
            (targetEnergy - mat.uniforms.uMouseEnergy.value) * 0.08;
        });
        targetEnergy *= 0.985;

        // Update volumetric light beams
        beamMats.forEach((mat) => {
          mat.uniforms.uTime.value = elapsed;
        });

        // Update flowing diagonal particle light streams (top-right -> bottom-center/left)
        for (let i = 0; i < STREAM_COUNT; i++) {
          let p = streamProgress[i] + streamSpeeds[i] * dt;
          if (p > 1.0) p -= 1.0;
          streamProgress[i] = p;

          const offX = streamOffsets[i * 2];
          const offZ = streamOffsets[i * 2 + 1];

          const x = 11.5 - p * 17.5 + offX * 0.35;
          const y = 4.2 - p * 7.6 + Math.sin(p * 6.283 + i) * 0.65;
          const z = -2.2 + Math.sin(p * 3.1415) * 2.1 + offZ;

          streamPos[i * 3] = x;
          streamPos[i * 3 + 1] = y;
          streamPos[i * 3 + 2] = z;

          // Fade cleanly on left side & at stream ends
          const endFade = Math.sin(p * Math.PI);
          const leftFade = Math.min(1, Math.max(0, (x + 5.5) / 7.5));
          streamAlphas[i] = endFade * leftFade * 0.72;
        }
        streamPosAttr.needsUpdate = true;
        streamAlphaAttr.needsUpdate = true;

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
        beamMats.forEach((m) => m.dispose());
        ribbonGeo.dispose();
        auroraMats.forEach((m) => m.dispose());
        streamGeo.dispose();
        streamMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f4f8ff_50%,#e0f2fe_100%)]"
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
