import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";

/**
 * Builds a thick, smooth, rounded-edge 3D sculpted wave mesh along a CatmullRomCurve3
 * with an elliptical stadium cross-section and per-vertex royal-blue -> cyan gradient.
 */
function buildSculptedGlassWaveGeometry(
  three: typeof THREE,
  curve: THREE.CatmullRomCurve3,
  uSegments: number,
  vSegments: number,
  halfWidth: number,
  halfThickness: number,
  twistTurns: number,
  phaseOffset: number
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(uSegments, false);
  const vertexCount = (uSegments + 1) * (vSegments + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const colors = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  const cRoyal = new three.Color(0x2563eb);
  const cSky = new three.Color(0x38bdf8);
  const cCyan = new three.Color(0x06b6d4);
  const cIce = new three.Color(0xe0f2fe);
  const tmpColor = new three.Color();

  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments;
    const center = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    const twist = u * twistTurns * Math.PI * 2 + phaseOffset;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const wDir = new three.Vector3()
      .addScaledVector(N, cosT)
      .addScaledVector(B, sinT)
      .normalize();
    const tDir = new three.Vector3()
      .addScaledVector(N, -sinT)
      .addScaledVector(B, cosT)
      .normalize();

    // Smoothly taper width & thickness at both ends into rounded tips
    const endTaper = Math.sin(u * Math.PI);
    const wRadius = halfWidth * (0.18 + 0.82 * Math.pow(endTaper, 0.55));
    const tRadius = halfThickness * (0.2 + 0.8 * Math.pow(endTaper, 0.65));

    // Smooth color gradient along the wave
    const g = 0.5 + 0.5 * Math.sin(u * Math.PI * 2.2 + phaseOffset);
    tmpColor.copy(cRoyal).lerp(cSky, g);
    if (g > 0.6) {
      tmpColor.lerp(cCyan, (g - 0.6) * 1.4);
    }

    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments;
      const theta = v * Math.PI * 2;
      const cosV = Math.cos(theta);
      const sinV = Math.sin(theta);

      // Rounded stadium/lens cross-section for sleek optical glass ridges
      const px =
        center.x +
        wDir.x * (cosV * wRadius) +
        tDir.x * (sinV * tRadius);
      const py =
        center.y +
        wDir.y * (cosV * wRadius) +
        tDir.y * (sinV * tRadius);
      const pz =
        center.z +
        wDir.z * (cosV * wRadius) +
        tDir.z * (sinV * tRadius);

      const idx = i * (vSegments + 1) + j;
      positions[idx * 3] = px;
      positions[idx * 3 + 1] = py;
      positions[idx * 3 + 2] = pz;

      // Approximate outward normal
      const nx = wDir.x * (cosV / Math.max(wRadius, 0.01)) + tDir.x * (sinV / Math.max(tRadius, 0.01));
      const ny = wDir.y * (cosV / Math.max(wRadius, 0.01)) + tDir.y * (sinV / Math.max(tRadius, 0.01));
      const nz = wDir.z * (cosV / Math.max(wRadius, 0.01)) + tDir.z * (sinV / Math.max(tRadius, 0.01));
      const nLen = Math.hypot(nx, ny, nz) || 1;
      normals[idx * 3] = nx / nLen;
      normals[idx * 3 + 1] = ny / nLen;
      normals[idx * 3 + 2] = nz / nLen;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;

      // Brighter icy rim on the outer edges of the cross-section
      const edgeRim = Math.pow(Math.abs(cosV), 2.0);
      const vCol = tmpColor.clone().lerp(cIce, edgeRim * 0.45);
      colors[idx * 3] = vCol.r;
      colors[idx * 3 + 1] = vCol.g;
      colors[idx * 3 + 2] = vCol.b;
    }
  }

  for (let i = 0; i < uSegments; i++) {
    for (let j = 0; j < vSegments; j++) {
      const a = i * (vSegments + 1) + j;
      const b = (i + 1) * (vSegments + 1) + j;
      const c = (i + 1) * (vSegments + 1) + (j + 1);
      const d = i * (vSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new three.BufferGeometry();
  geo.setAttribute("position", new three.BufferAttribute(positions, 3));
  geo.setAttribute("normal", new three.BufferAttribute(normals, 3));
  geo.setAttribute("uv", new three.BufferAttribute(uvs, 2));
  geo.setAttribute("color", new three.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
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

    Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ]).then(([three, { RoomEnvironment }]) => {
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
      renderer.toneMapping = three.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";

      mount.innerHTML = "";
      mount.appendChild(renderer.domElement);

      const scene = new three.Scene();

      // Studio Environment Map (critical for real physical glass reflections)
      const pmremGenerator = new three.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;

      const rect = container.getBoundingClientRect();
      const aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
      const camera = new three.PerspectiveCamera(40, aspect, 0.1, 100);
      const baseCamPos = new three.Vector3(0.2, 0.1, 12.0);
      const lookTarget = new three.Vector3(1.2, -0.25, -0.4);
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

      // Strong directional studio lights for crisp white glass highlights
      const keyLight = new three.DirectionalLight(0xffffff, 2.8);
      keyLight.position.set(6, 10, 8);
      scene.add(keyLight);

      const rimLight = new three.DirectionalLight(0xbae6fd, 2.0);
      rimLight.position.set(-6, 5, 4);
      scene.add(rimLight);

      const cyanBacklight = new three.DirectionalLight(0x38bdf8, 1.8);
      cyanBacklight.position.set(7, -6, -5);
      scene.add(cyanBacklight);

      // Real Physical Glass Material
      const glassMatPrimary = new three.MeshPhysicalMaterial({
        vertexColors: true,
        transmission: 0.85,
        thickness: 1.8,
        roughness: 0.08,
        metalness: 0.1,
        ior: 1.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        attenuationColor: new three.Color(0x06b6d4),
        attenuationDistance: 2.2,
        envMapIntensity: 1.6,
        transparent: true,
        opacity: 0.96,
      });

      const glassMatSecondary = new three.MeshPhysicalMaterial({
        vertexColors: true,
        transmission: 0.82,
        thickness: 1.5,
        roughness: 0.09,
        metalness: 0.1,
        ior: 1.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        attenuationColor: new three.Color(0x2563eb),
        attenuationDistance: 2.4,
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0.92,
      });

      // Sculpted 3D Glass Wave Models curving from top-right -> behind right card -> bottom edge
      const curvePrimary = new three.CatmullRomCurve3([
        new three.Vector3(11.6, 5.2, -1.8),
        new three.Vector3(7.6, 2.6, -0.4),
        new three.Vector3(5.2, -0.6, 1.1),
        new three.Vector3(1.6, -3.1, 0.3),
        new three.Vector3(-3.8, -3.9, -1.4),
      ]);

      const curveSecondary = new three.CatmullRomCurve3([
        new three.Vector3(10.2, 5.6, -2.6),
        new three.Vector3(6.4, 2.1, -1.4),
        new three.Vector3(3.8, -1.3, 0.1),
        new three.Vector3(0.4, -3.4, -0.5),
        new three.Vector3(-4.6, -4.1, -2.2),
      ]);

      const uSegs = 96;
      const vSegs = 22;

      const geoPrimary = buildSculptedGlassWaveGeometry(
        three,
        curvePrimary,
        uSegs,
        vSegs,
        1.75,
        0.26,
        0.65,
        0.0
      );
      const geoSecondary = buildSculptedGlassWaveGeometry(
        three,
        curveSecondary,
        uSegs,
        vSegs,
        1.35,
        0.22,
        -0.55,
        1.2
      );

      const basePosPrimary = new Float32Array(
        geoPrimary.getAttribute("position").array as Float32Array
      );
      const basePosSecondary = new Float32Array(
        geoSecondary.getAttribute("position").array as Float32Array
      );

      const meshPrimary = new three.Mesh(geoPrimary, glassMatPrimary);
      const meshSecondary = new three.Mesh(geoSecondary, glassMatSecondary);
      scene.add(meshSecondary);
      scene.add(meshPrimary);

      // Raycaster onto sweeping wave plane for 3D cursor vertex bending
      const raycaster = new three.Raycaster();
      const ndc = new three.Vector2(0, 0);
      const hitPlane = new three.Plane(new three.Vector3(0, 0, 1), 0.2);
      const hitPoint = new three.Vector3();

      const targetCamOffset = { x: 0, y: 0 };
      const cursor3D = new three.Vector3(5, 0, 0);
      const smoothCursor3D = new three.Vector3(5, 0, 0);
      let targetEnergy = 0;
      let currentEnergy = 0;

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
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          cursor3D.copy(hitPoint);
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

      function updateWaveVertices(
        geo: THREE.BufferGeometry,
        base: Float32Array,
        elapsed: number,
        phase: number
      ) {
        const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const count = posAttr.count;

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const bx = base[i3];
          const by = base[i3 + 1];
          const bz = base[i3 + 2];

          // Smooth organic 3D wave undulation & twist
          const waveY = Math.sin(bx * 0.45 - elapsed * 0.9 + phase) * 0.18;
          const waveZ = Math.cos(by * 0.55 + elapsed * 0.75 + phase) * 0.22;

          // Tactile 3D cursor bend/ripple
          const dx = bx - smoothCursor3D.x;
          const dy = by - smoothCursor3D.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          let cursorDispZ = 0;
          let cursorDispY = 0;
          if (dist < 4.5 && currentEnergy > 0.005) {
            const falloff = Math.exp(-dist * 0.55) * currentEnergy;
            cursorDispZ = Math.sin(dist * 2.2 - elapsed * 4.5) * falloff * 0.48 + falloff * 0.35;
            cursorDispY = falloff * 0.22;
          }

          arr[i3] = bx;
          arr[i3 + 1] = by + waveY + cursorDispY;
          arr[i3 + 2] = bz + waveZ + cursorDispZ;
        }
        posAttr.needsUpdate = true;
        geo.computeVertexNormals();
      }

      function animate(now: number) {
        if (disposed) return;
        const elapsed = (now - startTime) * 0.001;

        // Smooth PerspectiveCamera 3D parallax
        camera.position.x += (baseCamPos.x + targetCamOffset.x - camera.position.x) * 0.055;
        camera.position.y += (baseCamPos.y + targetCamOffset.y - camera.position.y) * 0.055;
        camera.lookAt(lookTarget);

        smoothCursor3D.lerp(cursor3D, 0.1);
        currentEnergy += (targetEnergy - currentEnergy) * 0.08;
        targetEnergy *= 0.985;

        updateWaveVertices(geoPrimary, basePosPrimary, elapsed, 0.0);
        updateWaveVertices(geoSecondary, basePosSecondary, elapsed, 1.8);

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      }

      rafId = requestAnimationFrame(animate);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
        geoPrimary.dispose();
        geoSecondary.dispose();
        glassMatPrimary.dispose();
        glassMatSecondary.dispose();
        envRT.dispose();
        roomEnv.dispose();
        pmremGenerator.dispose();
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
