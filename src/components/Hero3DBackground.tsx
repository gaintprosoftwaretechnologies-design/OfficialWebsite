import { useEffect, useRef, useState } from "react";

const SILK_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouseLocal;
  uniform float uMouseEnergy;

  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying vec2 vUv;
  varying float vHeight;
  varying float vRidge;

  // Smooth domain-warped sculptural silk height field
  float silkHeight(vec2 p, float t) {
    // Diagonal fold coordinate
    float d1 = p.x * 0.42 + p.y * 0.56;
    float d2 = p.x * -0.35 + p.y * 0.48;

    // Warp space slightly for organic flowing cloth folds
    float warpX = sin(p.y * 0.28 + t * 0.45) * 1.15;
    float warpY = cos(p.x * 0.24 - t * 0.38) * 0.95;

    float fold1 = sin(d1 * 1.15 + warpX * 0.55 - t * 0.62) * 1.15;
    float fold2 = sin(d2 * 1.55 + warpY * 0.45 + t * 0.48) * 0.62;
    float fold3 = cos((p.x * 0.68 + p.y * 0.22) - t * 0.78) * 0.34;
    float micro = sin(p.x * 1.35 - p.y * 1.1 + t * 0.95) * 0.12;

    // Tactile cursor pull & liquid ripple on the silk surface
    vec2 delta = p - uMouseLocal;
    float dist = length(delta);
    float pull = exp(-dist * 0.34) * uMouseEnergy * 1.35;
    float ripple = sin(dist * 2.4 - t * 4.5) * exp(-dist * 0.28) * uMouseEnergy * 0.48;

    return fold1 + fold2 + fold3 + micro + pull + ripple;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float h = silkHeight(pos.xy, uTime);
    float eps = 0.08;
    float hx = silkHeight(pos.xy + vec2(eps, 0.0), uTime);
    float hy = silkHeight(pos.xy + vec2(0.0, eps), uTime);

    pos.z += h;

    vec3 localNormal = normalize(vec3(h - hx, h - hy, eps));
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);

    vHeight = h;
    vRidge = clamp(length(vec2(hx - h, hy - h)) * 7.5, 0.0, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * localNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SILK_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform vec2 uPointerNdc;
  uniform float uMouseEnergy;

  varying vec3 vWorldPos;
  varying vec3 vNormalWorld;
  varying vec2 vUv;
  varying float vHeight;
  varying float vRidge;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(uCameraPos - vWorldPos);

    // Studio key light dynamically shifts toward pointer for silky moving highlights
    vec3 keyLight = normalize(vec3(
      0.45 + uPointerNdc.x * 0.45 * uMouseEnergy,
      0.75 + uPointerNdc.y * 0.35 * uMouseEnergy,
      0.65
    ));
    vec3 rimLight = normalize(vec3(-0.72, 0.35, 0.55));
    vec3 fillLight = normalize(vec3(0.25, -0.8, 0.45));

    float diffKey = max(dot(N, keyLight), 0.0);
    float diffRim = max(dot(N, rimLight), 0.0);
    float diffFill = max(dot(N, fillLight), 0.0);

    vec3 H = normalize(keyLight + V);
    float satinSpec = pow(max(dot(N, H), 0.0), 14.0);
    float glossSpec = pow(max(dot(N, H), 0.0), 64.0);

    vec3 H2 = normalize(rimLight + V);
    float rimSpec = pow(max(dot(N, H2), 0.0), 22.0);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.35);

    // Rich, luminous iridescent color palette
    vec3 cSapphire = vec3(0.114, 0.306, 0.847); // #1d4ed8 Deep Sapphire
    vec3 cRoyal    = vec3(0.145, 0.388, 0.922); // #2563eb Electric Royal Blue
    vec3 cIndigo   = vec3(0.388, 0.400, 0.945); // #6366f1 Soft Violet-Indigo
    vec3 cCyan     = vec3(0.024, 0.714, 0.831); // #06b6d4 Luminous Cyan
    vec3 cSky      = vec3(0.220, 0.741, 0.973); // #38bdf8 Aqua Sky
    vec3 cPearl    = vec3(0.941, 0.976, 1.000); // #f0f9ff Pearlescent Ice

    // Map height + normal orientation to iridescent silk bands
    float hNorm = smoothstep(-1.7, 1.7, vHeight);
    float iridPhase = sin(vWorldPos.x * 0.22 + vWorldPos.y * 0.28 + uTime * 0.32 + fresnel * 2.4) * 0.5 + 0.5;

    // Deep valleys -> royal/sapphire + subtle violet-indigo
    vec3 valleyCol = mix(cSapphire, cIndigo, iridPhase * 0.52);
    // Mid-slopes -> electric royal blue & sky
    vec3 midCol = mix(cRoyal, cSky, smoothstep(0.2, 0.8, hNorm));
    // Crests -> luminous cyan/aqua & pearlescent ice
    vec3 crestCol = mix(cCyan, cSky, iridPhase * 0.65);

    vec3 baseCol = mix(valleyCol, midCol, smoothstep(0.05, 0.55, hNorm));
    baseCol = mix(baseCol, crestCol, smoothstep(0.48, 0.95, hNorm));

    // Apply studio lighting + dual-lobe specular sheen
    vec3 lit = baseCol * (0.48 + 0.62 * diffKey)
             + cIndigo * diffFill * 0.22
             + cCyan * diffRim * 0.32;

    lit += mix(cSky, cPearl, 0.6) * satinSpec * 0.42;
    lit += vec3(1.0) * glossSpec * 0.85;
    lit += cCyan * rimSpec * 0.35;

    // Strong Fresnel pearlescent rim glow along silk folds
    vec3 rimCol = mix(cSky, cPearl, 0.55 + 0.45 * iridPhase);
    lit = mix(lit, rimCol, fresnel * 0.68);

    // Subtle luxury micro-grain to eliminate gradient banding
    float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.014;
    lit += grain;

    // Keep left side behind hero headline clean & high-contrast, full vivid sculpture on right/bottom
    float rightMask = smoothstep(-6.8, 2.2, vWorldPos.x);
    float bottomBoost = smoothstep(3.8, -3.5, vWorldPos.y) * 0.35;
    float presence = clamp(rightMask + bottomBoost, 0.0, 1.0);

    // Softly blend into crisp light-mode ice-white on far left & top edges
    vec3 bgWhite = vec3(0.976, 0.988, 1.0);
    vec3 finalCol = mix(bgWhite, lit, 0.14 + 0.86 * presence);

    // Edge fade so mesh blends seamlessly into Hero section bounds
    float edgeX = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
    float edgeY = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
    float alpha = edgeX * edgeY * (0.25 + 0.75 * presence);

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), clamp(alpha, 0.0, 0.96));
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
      const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 100);
      const baseCamPos = new THREE.Vector3(0.2, -0.2, 11.4);
      const lookTarget = new THREE.Vector3(1.2, -0.2, -1.0);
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
        uMouseLocal: { value: new THREE.Vector2(3.0, 0.0) },
        uMouseEnergy: { value: 0 },
        uCameraPos: { value: camera.position.clone() },
        uPointerNdc: { value: new THREE.Vector2(0.3, 0.1) },
      };

      // High-resolution sculptural 3D liquid-silk mesh
      const silkGeo = new THREE.PlaneGeometry(34, 24, 190, 130);
      const silkMat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SILK_VERTEX_SHADER,
        fragmentShader: SILK_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const silkMesh = new THREE.Mesh(silkGeo, silkMat);
      silkMesh.position.set(1.6, -0.35, -1.2);
      silkMesh.rotation.set(-0.56, 0.14, -0.18);
      scene.add(silkMesh);

      // Raycaster onto the tilted silk plane for tactile liquid distortion
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2(0, 0);
      const planeNormal = new THREE.Vector3(0, 0, 1).applyEuler(silkMesh.rotation);
      const silkPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        planeNormal,
        silkMesh.position
      );
      const hitPoint = new THREE.Vector3();
      const localHit = new THREE.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const targetPointerNdc = { x: 0.3, y: 0.1 };
      const targetLocalMouse = { x: 3.0, y: 0.0 };
      let targetEnergy = 0;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.1;
        targetCamOffset.y = ny * 0.65;
        targetPointerNdc.x = nx;
        targetPointerNdc.y = ny;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(silkPlane, hitPoint)) {
          localHit.copy(hitPoint);
          silkMesh.worldToLocal(localHit);
          targetLocalMouse.x = localHit.x;
          targetLocalMouse.y = localHit.y;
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
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);
        uniforms.uCameraPos.value.copy(camera.position);

        // Smooth tactile silk pull & studio light tracking
        uniforms.uMouseLocal.value.x += (targetLocalMouse.x - uniforms.uMouseLocal.value.x) * 0.1;
        uniforms.uMouseLocal.value.y += (targetLocalMouse.y - uniforms.uMouseLocal.value.y) * 0.1;
        uniforms.uPointerNdc.value.x += (targetPointerNdc.x - uniforms.uPointerNdc.value.x) * 0.08;
        uniforms.uPointerNdc.value.y += (targetPointerNdc.y - uniforms.uPointerNdc.value.y) * 0.08;
        uniforms.uMouseEnergy.value += (targetEnergy - uniforms.uMouseEnergy.value) * 0.08;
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
        silkGeo.dispose();
        silkMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f0f6ff_45%,#dbeafe_100%)]"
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
