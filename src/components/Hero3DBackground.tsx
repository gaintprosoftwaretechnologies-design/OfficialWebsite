import { useEffect, useRef, useState } from "react";

interface ColumnDef {
  x: number;
  width: number;
  height: number;
  depth: number;
  variant: "cyan" | "royal" | "ice";
  phase: number;
  speed: number;
}

const COLUMNS: ColumnDef[] = [
  { x: 540, width: 46, height: 260, depth: 0.4, variant: "ice", phase: 0.0, speed: 0.55 },
  { x: 604, width: 54, height: 340, depth: 0.7, variant: "cyan", phase: 0.8, speed: 0.65 },
  { x: 676, width: 48, height: 290, depth: 0.5, variant: "royal", phase: 1.5, speed: 0.5 },
  { x: 742, width: 60, height: 410, depth: 0.9, variant: "cyan", phase: 2.1, speed: 0.7 },
  { x: 820, width: 52, height: 355, depth: 0.6, variant: "ice", phase: 2.9, speed: 0.58 },
  { x: 890, width: 64, height: 445, depth: 1.0, variant: "royal", phase: 3.6, speed: 0.62 },
  { x: 972, width: 50, height: 330, depth: 0.55, variant: "cyan", phase: 4.3, speed: 0.68 },
  { x: 1040, width: 62, height: 465, depth: 0.85, variant: "royal", phase: 5.0, speed: 0.52 },
  { x: 1120, width: 54, height: 375, depth: 0.65, variant: "ice", phase: 5.7, speed: 0.6 },
];

export function Hero3DBackground({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const colRefs = useRef<(SVGGElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    const target = { nx: 0, ny: 0 };
    const current = { nx: 0, ny: 0 };

    function handlePointerMove(e: PointerEvent) {
      if (!container) return;
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;

      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.nx = nx;
      target.ny = ny;

      // Find nearest column in SVG viewBox X (0..1200)
      const svgX = ((e.clientX - r.left) / r.width) * 1200;
      let bestIdx: number | null = null;
      let bestDist = 70;
      COLUMNS.forEach((col, idx) => {
        const cx = col.x + col.width / 2;
        const dist = Math.abs(svgX - cx);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setHoveredIdx(bestIdx);
    }

    function handlePointerLeave() {
      target.nx = 0;
      target.ny = 0;
      setHoveredIdx(null);
    }

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    const startTime = performance.now();

    function animate(now: number) {
      const t = (now - startTime) * 0.001;

      current.nx += (target.nx - current.nx) * 0.06;
      current.ny += (target.ny - current.ny) * 0.06;

      COLUMNS.forEach((col, idx) => {
        const el = colRefs.current[idx];
        if (!el) return;

        const breathY = Math.sin(t * col.speed + col.phase) * 12;
        const px = -current.nx * 14 * col.depth;
        const py = breathY - current.ny * 8 * col.depth;
        el.setAttribute(
          "transform",
          `translate(${px.toFixed(2)}, ${py.toFixed(2)})`
        );
      });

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
      {/* Subtle right-side atmospheric glow keeping left headline pure white */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 75% at 78% 58%, rgba(219, 234, 254, 0.55) 0%, rgba(240, 249, 255, 0.3) 45%, rgba(255, 255, 255, 1) 80%)",
        }}
      />

      <svg
        className="relative z-10 h-full w-full"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <defs>
          <linearGradient id="col-cyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#eff6ff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="col-royal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#eff6ff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="col-ice" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.3" />
            <stop offset="60%" stopColor="#dbeafe" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="col-cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {COLUMNS.map((col, idx) => {
          const y = 620 - col.height;
          const isHovered = hoveredIdx === idx;
          const fillId =
            col.variant === "cyan"
              ? "url(#col-cyan)"
              : col.variant === "royal"
              ? "url(#col-royal)"
              : "url(#col-ice)";

          return (
            <g
              key={col.x}
              ref={(el) => {
                colRefs.current[idx] = el;
              }}
              style={{
                opacity: isHovered ? 1 : 0.88,
                transition: "opacity 280ms ease",
              }}
            >
              {/* Main Translucent Light Pillar */}
              <rect
                x={col.x}
                y={y}
                width={col.width}
                height={col.height + 40}
                rx={14}
                fill={fillId}
                stroke={isHovered ? "#3b82f6" : "#bfdbfe"}
                strokeOpacity={isHovered ? 0.55 : 0.45}
                strokeWidth={1.2}
              />
              {/* Crisp Luminous Top Accent Line */}
              <rect
                x={col.x + 8}
                y={y + 4}
                width={col.width - 16}
                height={2.5}
                rx={1.5}
                fill="url(#col-cap)"
                fillOpacity={isHovered ? 0.95 : 0.6}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
