import { useEffect, useRef } from "react";
import heroBg from "../assets/hero-bg.jpg";

export function Hero3DBackground({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    function handlePointerMove(e: PointerEvent) {
      if (!container || window.innerWidth < 1024) return;
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;

      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    }

    function handlePointerLeave() {
      target.x = 0;
      target.y = 0;
    }

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    function animate() {
      if (!img) return;
      if (window.innerWidth < 1024) {
        img.style.transform = "none";
      } else {
        current.x += (target.x - current.x) * 0.06;
        current.y += (target.y - current.y) * 0.06;
        const tx = Math.round(-current.x * 10);
        const ty = Math.round(-current.y * 8);
        img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.02)`;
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
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-white"
    >
      <img
        ref={imgRef}
        src={heroBg}
        alt=""
        className="h-full w-full object-cover object-right will-change-transform lg:scale-[1.02]"
      />
      {/* Clean white readability wash on mobile so stacked text & cards stay 100% crisp */}
      <div className="absolute inset-0 bg-white/85 lg:hidden" />
    </div>
  );
}
