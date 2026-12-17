import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

function createRoundedTileGeometry(
  three: typeof THREE,
  width: number,
  height: number,
  depth: number,
  radius: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.4, hh * 0.4);

  const shape = new three.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new three.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

const PARTICLE_VERTEX_SHADER = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp((110.0 / max(-mvPos.z, 1.0)) * aSize, 2.0, 9.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.48, 0.12, d) * 0.78;
    gl_FragColor = vec4(vColor, alpha);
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
      const camera = new three.PerspectiveCamera(40, aspect, 0.1, 100);
      const baseCamPos = new three.Vector3(0.2, 0.1, 12.6);
      const lookTarget = new three.Vector3(1.4, -0.1, 0.0);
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

      // Crisp studio lighting for bevelled glass highlights
      const ambient = new three.AmbientLight(0xf0f9ff, 1.45);
      scene.add(ambient);

      const keyLight = new three.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(7, 10, 9);
      scene.add(keyLight);

      const cyanRim = new three.DirectionalLight(0x38bdf8, 1.7);
      cyanRim.position.set(-5, 4, 5);
      scene.add(cyanRim);

      const royalBounce = new three.DirectionalLight(0x2563eb, 1.15);
      royalBounce.position.set(6, -7, 4);
      scene.add(royalBounce);

      // Materials for Frosted-Glass & Crystal Tiles
      const glassMats = [
        new three.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.08,
          roughness: 0.14,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          transparent: true,
          opacity: 0.68,
        }),
        new three.MeshPhysicalMaterial({
          color: 0x93c5fd,
          emissive: 0x2563eb,
          emissiveIntensity: 0.1,
          roughness: 0.12,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          transparent: true,
          opacity: 0.62,
        }),
        new three.MeshPhysicalMaterial({
          color: 0xbae6fd,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.09,
          roughness: 0.16,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          transparent: true,
          opacity: 0.65,
        }),
        new three.MeshPhysicalMaterial({
          color: 0x60a5fa,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.12,
          roughness: 0.1,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          transparent: true,
          opacity: 0.56,
        }),
      ];

      const edgeMatWhite = new three.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
      });
      const edgeMatCyan = new three.LineBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.78,
      });

      // Architectural cluster of 21 3D bevelled glass tiles & crystal prisms
      // Arranged diagonally across the right & bottom-right; left side stays pure white
      const tileConfigs = [
        { x: 6.4, y: 2.9, z: -1.4, w: 1.9, h: 1.9, d: 0.28, rx: 0.28, ry: -0.45, rz: 0.14 },
        { x: 8.6, y: 1.8, z: -0.6, w: 1.5, h: 2.3, d: 0.24, rx: -0.22, ry: -0.55, rz: -0.18 },
        { x: 4.4, y: 2.1, z: -2.6, w: 1.4, h: 1.4, d: 0.22, rx: 0.35, ry: 0.25, rz: 0.22 },
        { x: 7.3, y: 0.3, z: -2.0, w: 2.4, h: 1.35, d: 0.22, rx: -0.18, ry: -0.35, rz: 0.08 },
        { x: 9.8, y: -0.6, z: -1.8, w: 1.6, h: 1.6, d: 0.3, rx: 0.42, ry: -0.32, rz: -0.25 },
        { x: 5.2, y: -1.2, z: -0.8, w: 1.75, h: 1.2, d: 0.22, rx: 0.24, ry: -0.42, rz: 0.12 },
        { x: 7.8, y: -2.3, z: 0.2, w: 1.55, h: 1.55, d: 0.28, rx: -0.3, ry: 0.38, rz: -0.14 },
        { x: 3.1, y: -2.6, z: -1.5, w: 1.45, h: 1.0, d: 0.2, rx: 0.32, ry: 0.22, rz: 0.18 },
        { x: 5.9, y: -3.2, z: -1.2, w: 2.1, h: 1.2, d: 0.24, rx: -0.26, ry: -0.28, rz: 0.1 },
        { x: 9.1, y: -3.1, z: -2.2, w: 1.25, h: 1.8, d: 0.26, rx: 0.2, ry: -0.5, rz: -0.2 },
        { x: 2.2, y: 0.6, z: -3.8, w: 1.3, h: 1.3, d: 0.2, rx: -0.35, ry: 0.4, rz: 0.15 },
        { x: 1.5, y: -3.4, z: -2.6, w: 1.15, h: 1.15, d: 0.2, rx: 0.28, ry: -0.3, rz: -0.12 },
        { x: 4.1, y: 3.5, z: -3.4, w: 1.1, h: 1.65, d: 0.2, rx: -0.25, ry: 0.35, rz: 0.25 },
        { x: 10.5, y: 3.2, z: -3.2, w: 1.7, h: 1.7, d: 0.3, rx: 0.18, ry: -0.6, rz: 0.1 },
        { x: 6.7, y: 1.6, z: 0.7, w: 0.85, h: 0.85, d: 0.22, rx: 0.45, ry: 0.35, rz: -0.2 },
        { x: 8.3, y: -1.0, z: 0.9, w: 0.95, h: 0.95, d: 0.24, rx: -0.35, ry: -0.45, rz: 0.22 },
        { x: 4.6, y: -2.1, z: 0.6, w: 0.78, h: 1.15, d: 0.2, rx: 0.3, ry: 0.4, rz: -0.16 },
        { x: 3.3, y: 1.3, z: -1.6, w: 0.9, h: 0.9, d: 0.18, rx: -0.2, ry: 0.5, rz: 0.12 },
        { x: 10.2, y: -2.0, z: -3.8, w: 1.5, h: 1.5, d: 0.25, rx: 0.3, ry: -0.4, rz: 0.2 },
        { x: 7.4, y: -3.8, z: -3.0, w: 1.6, h: 1.0, d: 0.22, rx: -0.2, ry: 0.25, rz: -0.15 },
        { x: 5.5, y: 3.8, z: -4.4, w: 1.8, h: 1.3, d: 0.24, rx: 0.22, ry: -0.38, rz: 0.14 },
      ];

      const tileGeos: THREE.BufferGeometry[] = [];
      const edgeGeos: THREE.EdgesGeometry[] = [];
      const tiles: {
        group: THREE.Group;
        basePos: THREE.Vector3;
        baseRot: THREE.Euler;
        floatSpeed: number;
        rotSpeed: number;
        phase: number;
      }[] = [];

      tileConfigs.forEach((cfg, idx) => {
        const geo = createRoundedTileGeometry(three, cfg.w, cfg.h, cfg.d, 0.16);
        tileGeos.push(geo);

        const edgeGeo = new three.EdgesGeometry(geo, 24);
        edgeGeos.push(edgeGeo);

        const mesh = new three.Mesh(geo, glassMats[idx % glassMats.length]);
        const edges = new three.LineSegments(
          edgeGeo,
          idx % 2 === 0 ? edgeMatWhite : edgeMatCyan
        );

        const group = new three.Group();
        group.add(mesh);
        group.add(edges);
        group.position.set(cfg.x, cfg.y, cfg.z);
        group.rotation.set(cfg.rx, cfg.ry, cfg.rz);
        scene.add(group);

        tiles.push({
          group,
          basePos: new three.Vector3(cfg.x, cfg.y, cfg.z),
          baseRot: new three.Euler(cfg.rx, cfg.ry, cfg.rz),
          floatSpeed: 0.42 + (idx % 5) * 0.1,
          rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.08 + (idx % 4) * 0.03),
          phase: idx * 0.73,
        });
      });

      // 60 crisp floating dust/data particles in brand blue (#2563eb / #38bdf8)
      const PARTICLE_COUNT = 60;
      const pBase = new Float32Array(PARTICLE_COUNT * 3);
      const pPos = new Float32Array(PARTICLE_COUNT * 3);
      const pSizes = new Float32Array(PARTICLE_COUNT);
      const pColors = new Float32Array(PARTICLE_COUNT * 3);

      const cRoyal = new three.Color(0x2563eb);
      const cCyan = new three.Color(0x38bdf8);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const x = 1.2 + Math.random() * 9.8;
        const y = (Math.random() - 0.5) * 8.2;
        const z = -4.2 + Math.random() * 5.2;
        pBase[i * 3] = x;
        pBase[i * 3 + 1] = y;
        pBase[i * 3 + 2] = z;
        pPos[i * 3] = x;
        pPos[i * 3 + 1] = y;
        pPos[i * 3 + 2] = z;
        pSizes[i] = 0.65 + Math.random() * 0.9;

        const c = i % 2 === 0 ? cRoyal : cCyan;
        pColors[i * 3] = c.r;
        pColors[i * 3 + 1] = c.g;
        pColors[i * 3 + 2] = c.b;
      }

      const pGeo = new three.BufferGeometry();
      const pPosAttr = new three.BufferAttribute(pPos, 3);
      pGeo.setAttribute("position", pPosAttr);
      pGeo.setAttribute("aSize", new three.BufferAttribute(pSizes, 1));
      pGeo.setAttribute("aColor", new three.BufferAttribute(pColors, 3));

      const pMat = new three.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const particles = new three.Points(pGeo, pMat);
      scene.add(particles);

      // Pointer parallax & nearby tile tilt interaction
      const targetCamOffset = { x: 0, y: 0 };
      const pointerWorld = new three.Vector3(6, 0, 0);
      let pointerActive = false;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.15;
        targetCamOffset.y = ny * 0.65;
        pointerWorld.set(nx * 7.5 + 1.4, ny * 4.5, 0.5);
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

        // Smooth PerspectiveCamera 3D parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);

        // Animate 3D glass tiles + subtle tilt toward cursor
        tiles.forEach((tile) => {
          const floatY = Math.sin(elapsed * tile.floatSpeed + tile.phase) * 0.22;
          const floatX = Math.cos(elapsed * tile.floatSpeed * 0.7 + tile.phase) * 0.12;

          tile.group.position.x += (tile.basePos.x + floatX - tile.group.position.x) * 0.06;
          tile.group.position.y += (tile.basePos.y + floatY - tile.group.position.y) * 0.06;

          let targetRx = tile.baseRot.x + Math.sin(elapsed * 0.4 + tile.phase) * 0.08;
          let targetRy = tile.baseRot.y + elapsed * tile.rotSpeed;

          if (pointerActive) {
            const dx = pointerWorld.x - tile.group.position.x;
            const dy = pointerWorld.y - tile.group.position.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 5.5) {
              const influence = 1 - dist / 5.5;
              targetRy += dx * 0.065 * influence;
              targetRx -= dy * 0.065 * influence;
            }
          }

          tile.group.rotation.x += (targetRx - tile.group.rotation.x) * 0.06;
          tile.group.rotation.y += (targetRy - tile.group.rotation.y) * 0.06;
        });

        // Gentle particle drift
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          pPos[i * 3] = pBase[i * 3] + Math.sin(elapsed * 0.45 + i) * 0.18;
          pPos[i * 3 + 1] = pBase[i * 3 + 1] + Math.cos(elapsed * 0.55 + i * 0.7) * 0.2;
        }
        pPosAttr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        tileGeos.forEach((g) => g.dispose());
        edgeGeos.forEach((g) => g.dispose());
        glassMats.forEach((m) => m.dispose());
        edgeMatWhite.dispose();
        edgeMatCyan.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-white"
    >
      {/* Soft radial ice-blue light source behind the right-side 3D cluster */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(62% 72% at 78% 52%, rgba(219, 234, 254, 0.75) 0%, rgba(240, 249, 255, 0.45) 45%, rgba(255, 255, 255, 1) 82%)",
        }}
      />
      <div
        ref={mountRef}
        className={`relative z-10 h-full w-full transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
