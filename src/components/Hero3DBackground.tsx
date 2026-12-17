import { useEffect, useRef, useState } from "react";

const NODE_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aEnergy;
  attribute float aLeftFade;
  attribute vec3 aColor;

  varying float vEnergy;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vEnergy = aEnergy;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 1.0);

    // Depth-of-field sizing and subtle distance attenuation
    float sizeScale = (165.0 / dist) * aSize * (1.0 + aEnergy * 0.75);
    gl_PointSize = clamp(sizeScale, 2.0, 26.0);

    float depthAlpha = clamp(1.25 - (dist - 6.0) / 14.0, 0.18, 1.0);
    vAlpha = depthAlpha * aLeftFade;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NODE_FRAGMENT_SHADER = `
  varying float vEnergy;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp core + soft radial glow
    float core = smoothstep(0.22, 0.05, d);
    float halo = exp(-d * 6.5) * (0.55 + vEnergy * 0.45);
    vec3 col = mix(vColor, vec3(1.0), core * 0.55);

    float alpha = (core * 0.92 + halo * 0.55) * vAlpha;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
  }
`;

const LINE_VERTEX_SHADER = `
  attribute float aLineAlpha;
  attribute vec3 aLineColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aLineAlpha;
    vColor = aLineColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINE_FRAGMENT_SHADER = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.004) discard;
    gl_FragColor = vec4(vColor, clamp(vAlpha, 0.0, 0.72));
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
      const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
      const baseCamPos = new THREE.Vector3(0.4, 0.25, 11.5);
      const lookTarget = new THREE.Vector3(0.5, 0.0, -1.0);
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

      // Tilted 3D constellation group for architectural depth
      const networkGroup = new THREE.Group();
      networkGroup.rotation.x = -0.14;
      networkGroup.rotation.y = -0.16;
      scene.add(networkGroup);

      // Generate ~290 3D nodes (denser center/right, sparser behind left headline)
      const NODE_COUNT = 290;
      const basePositions = new Float32Array(NODE_COUNT * 3);
      const positions = new Float32Array(NODE_COUNT * 3);
      const velocities = new Float32Array(NODE_COUNT * 3);
      const sizes = new Float32Array(NODE_COUNT);
      const energies = new Float32Array(NODE_COUNT);
      const leftFades = new Float32Array(NODE_COUNT);
      const colors = new Float32Array(NODE_COUNT * 3);

      const cRoyal = new THREE.Color(0x2563eb);
      const cSky = new THREE.Color(0x38bdf8);
      const cCyan = new THREE.Color(0x0ea5e9);
      const palette = [cRoyal, cSky, cCyan];

      for (let i = 0; i < NODE_COUNT; i++) {
        // Bias ~70% of nodes toward center/right so left headline stays crisp
        const biasRight = Math.random() < 0.72;
        const x = biasRight
          ? -1.5 + Math.random() * 13.0
          : -10.5 + Math.random() * 9.5;
        const y = (Math.random() - 0.5) * 9.2;
        const z = (Math.random() - 0.5) * 9.0 - 1.0;

        basePositions[i * 3] = x;
        basePositions[i * 3 + 1] = y;
        basePositions[i * 3 + 2] = z;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        velocities[i * 3] = (Math.random() - 0.5) * 0.35;
        velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.35;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.25;

        sizes[i] = 0.65 + Math.random() * 0.85;
        energies[i] = 0;

        // Smooth fade behind left headline
        const tLeft = Math.min(1, Math.max(0, (x + 8.5) / 8.5));
        leftFades[i] = 0.25 + 0.75 * tLeft;

        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const nodeGeo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(positions, 3);
      const energyAttr = new THREE.BufferAttribute(energies, 1);
      nodeGeo.setAttribute("position", posAttr);
      nodeGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      nodeGeo.setAttribute("aEnergy", energyAttr);
      nodeGeo.setAttribute("aLeftFade", new THREE.BufferAttribute(leftFades, 1));
      nodeGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

      const nodeMat = new THREE.ShaderMaterial({
        vertexShader: NODE_VERTEX_SHADER,
        fragmentShader: NODE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const points = new THREE.Points(nodeGeo, nodeMat);
      networkGroup.add(points);

      // Precompute nearby edges for zero-allocation 60fps line rendering
      const MAX_DIST = 2.55;
      const MAX_DIST_SQ = MAX_DIST * MAX_DIST;
      const edgePairs: [number, number][] = [];

      for (let i = 0; i < NODE_COUNT; i++) {
        let connections = 0;
        for (let j = i + 1; j < NODE_COUNT; j++) {
          const dx = basePositions[i * 3] - basePositions[j * 3];
          const dy = basePositions[i * 3 + 1] - basePositions[j * 3 + 1];
          const dz = basePositions[i * 3 + 2] - basePositions[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < MAX_DIST_SQ) {
            edgePairs.push([i, j]);
            connections++;
            if (connections >= 5) break;
          }
        }
      }

      const edgeCount = edgePairs.length;
      const linePositions = new Float32Array(edgeCount * 6);
      const lineAlphas = new Float32Array(edgeCount * 2);
      const lineColors = new Float32Array(edgeCount * 6);

      const lineGeo = new THREE.BufferGeometry();
      const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
      const lineAlphaAttr = new THREE.BufferAttribute(lineAlphas, 1);
      const lineColorAttr = new THREE.BufferAttribute(lineColors, 3);
      lineGeo.setAttribute("position", linePosAttr);
      lineGeo.setAttribute("aLineAlpha", lineAlphaAttr);
      lineGeo.setAttribute("aLineColor", lineColorAttr);

      const lineMat = new THREE.ShaderMaterial({
        vertexShader: LINE_VERTEX_SHADER,
        fragmentShader: LINE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
      networkGroup.add(lineSegments);

      // Raycaster onto tilted constellation plane for 3D cursor interaction
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2(0, 0);
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.0);
      const hitPoint = new THREE.Vector3();
      const localCursor = new THREE.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      let pointerActive = false;

      function handlePointerMove(e: PointerEvent) {
        if (!container) return;
        const r = container.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;

        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);

        targetCamOffset.x = nx * 1.15;
        targetCamOffset.y = ny * 0.65;

        ndc.set(nx, ny);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          localCursor.copy(hitPoint);
          networkGroup.worldToLocal(localCursor);
          pointerActive = true;
        }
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
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);

        // Subtle continuous architectural drift of the 3D lattice
        networkGroup.rotation.y = -0.16 + Math.sin(elapsed * 0.14) * 0.06;
        networkGroup.rotation.x = -0.14 + Math.cos(elapsed * 0.11) * 0.03;

        // Update node positions, left-to-right data pulse, and 3D cursor repulsion
        for (let i = 0; i < NODE_COUNT; i++) {
          const bx = basePositions[i * 3];
          const by = basePositions[i * 3 + 1];
          const bz = basePositions[i * 3 + 2];

          const vx = velocities[i * 3];
          const vy = velocities[i * 3 + 1];
          const vz = velocities[i * 3 + 2];

          let px = bx + Math.sin(elapsed * 0.65 + i * 0.3) * vx * 0.9;
          let py = by + Math.cos(elapsed * 0.55 + i * 0.4) * vy * 0.9;
          let pz = bz + Math.sin(elapsed * 0.48 + i * 0.5) * vz * 0.9;

          // Subtle travelling left-to-right energy pulse
          const wavePulse = 0.5 + 0.5 * Math.sin(bx * 0.45 - elapsed * 1.35);
          let targetEnergy = wavePulse * 0.35;

          if (pointerActive) {
            const dx = px - localCursor.x;
            const dy = py - localCursor.y;
            const dz = (pz - localCursor.z) * 0.45;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < 10.5 && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const strength = 1.0 - dist / Math.sqrt(10.5);
              px += (dx / dist) * strength * 0.45;
              py += (dy / dist) * strength * 0.45;
              pz += strength * 0.35;
              targetEnergy = Math.max(targetEnergy, strength * 1.15);
            }
          }

          positions[i * 3] = px;
          positions[i * 3 + 1] = py;
          positions[i * 3 + 2] = pz;
          energies[i] += (targetEnergy - energies[i]) * 0.12;
        }
        posAttr.needsUpdate = true;
        energyAttr.needsUpdate = true;

        // Update connecting lines & highlight active packets
        for (let e = 0; e < edgeCount; e++) {
          const [a, b] = edgePairs[e];
          const ax = positions[a * 3];
          const ay = positions[a * 3 + 1];
          const az = positions[a * 3 + 2];
          const bx = positions[b * 3];
          const by = positions[b * 3 + 1];
          const bz = positions[b * 3 + 2];

          const o6 = e * 6;
          linePositions[o6] = ax;
          linePositions[o6 + 1] = ay;
          linePositions[o6 + 2] = az;
          linePositions[o6 + 3] = bx;
          linePositions[o6 + 4] = by;
          linePositions[o6 + 5] = bz;

          const dx = ax - bx;
          const dy = ay - by;
          const dz = az - bz;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const distAlpha = Math.max(0, 1 - dist / (MAX_DIST * 1.15));

          const eA = energies[a];
          const eB = energies[b];
          const fadeA = leftFades[a];
          const fadeB = leftFades[b];

          const o2 = e * 2;
          lineAlphas[o2] = distAlpha * (0.18 + eA * 0.55) * fadeA;
          lineAlphas[o2 + 1] = distAlpha * (0.18 + eB * 0.55) * fadeB;

          // Brighter royal-blue/cyan shift when energized
          const mixA = Math.min(1, eA);
          const mixB = Math.min(1, eB);
          lineColors[o6] = cSky.r + (cRoyal.r - cSky.r) * mixA;
          lineColors[o6 + 1] = cSky.g + (cRoyal.g - cSky.g) * mixA;
          lineColors[o6 + 2] = cSky.b + (cRoyal.b - cSky.b) * mixA;

          lineColors[o6 + 3] = cCyan.r + (cRoyal.r - cCyan.r) * mixB;
          lineColors[o6 + 4] = cCyan.g + (cRoyal.g - cCyan.g) * mixB;
          lineColors[o6 + 5] = cCyan.b + (cRoyal.b - cCyan.b) * mixB;
        }
        linePosAttr.needsUpdate = true;
        lineAlphaAttr.needsUpdate = true;
        lineColorAttr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        nodeGeo.dispose();
        nodeMat.dispose();
        lineGeo.dispose();
        lineMat.dispose();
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f2f7ff_50%,#e0eeff_100%)]"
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
