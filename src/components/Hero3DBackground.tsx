import { useEffect, useRef } from "react";
import heroBg from "../assets/hero-bg.jpg";

export function Hero3DBackground({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const layer = layerRef.current;
    const glow = glowRef.current;
    if (!container || !layer) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const target = { x: 0, y: 0, gx: 68, gy: 55, energy: 0 };
    const current = { x: 0, y: 0, gx: 68, gy: 55, energy: 0 };

    function handlePointerMove(e: PointerEvent) {
      if (!container) return;
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;

      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;

      target.x = nx;
      target.y = ny;
      target.gx = ((e.clientX - r.left) / r.width) * 100;
      target.gy = ((e.clientY - r.top) / r.height) * 100;
      target.energy = 1;
    }

    function handlePointerLeave() {
      target.x = 0;
      target.y = 0;
      target.energy = 0;
    }

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    const startTime = performance.now();

    function animate(now: number) {
      if (!layer) return;
      const t = (now - startTime) * 0.001;

      // Subtle continuous ambient float + smooth pointer 3D parallax
      const ambientX = Math.sin(t * 0.45) * 0.16;
      const ambientY = Math.cos(t * 0.35) * 0.12;

      current.x += (target.x + ambientX - current.x) * 0.05;
      current.y += (target.y + ambientY - current.y) * 0.05;
      current.gx += (target.gx - current.gx) * 0.06;
      current.gy += (target.gy - current.gy) * 0.06;
      current.energy += (target.energy - current.energy) * 0.05;

      const rotY = current.x * 2.2;
      const rotX = -current.y * 1.8;
      const tx = -current.x * 14;
      const ty = -current.y * 10;

      layer.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(
        3
      )}deg) rotateY(${rotY.toFixed(3)}deg) translate3d(${tx.toFixed(
        2
      )}px, ${ty.toFixed(2)}px, 0) scale(1.05)`;

      if (glow) {
        glow.style.background = `radial-gradient(520px circle at ${current.gx.toFixed(
          1
        )}% ${current.gy.toFixed(1)}%, rgba(56, 189, 248, ${(
          0.12 +
          current.energy * 0.1
        ).toFixed(3)}), transparent 65%)`;
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [containerRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f8fbff]"
    >
      <div
        ref={layerRef}
        className="absolute inset-0 bg-cover bg-center will-change-transform"
        style={{
          backgroundImage: `url(${heroBg})`,
          transform: "scale(1.05)",
        }}
      />
      {/* Subtle interactive specular light sheen */}
      <div
        ref={glowRef}
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(520px circle at 68% 55%, rgba(56, 189, 248, 0.12), transparent 65%)",
        }}
      />
    </div>
  );
}
