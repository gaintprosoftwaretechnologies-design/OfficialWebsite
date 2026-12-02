import { useEffect, useState } from "react";
import gaintproLogo from "../assets/gaintpro-logo.png";

const CRAWLER_UA_RE =
  /bot|crawler|spider|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|facebookexternalhit|twitterbot|linkedinbot|lighthouse|ptst|headlesschrome/i;

function shouldSkipLoader(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return true;
  }
  if (navigator.webdriver) return true;
  if (CRAWLER_UA_RE.test(navigator.userAgent)) return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  return false;
}

export function PageLoader() {
  const [skipImmediate] = useState(() => shouldSkipLoader());
  const [phase, setPhase] = useState<"enter" | "hold" | "exit" | "done">(
    () => (shouldSkipLoader() ? "done" : "enter")
  );

  useEffect(() => {
    if (skipImmediate) return;
    const t1 = setTimeout(() => setPhase("hold"), 100);
    const t2 = setTimeout(() => setPhase("exit"), 2800);
    const t3 = setTimeout(() => setPhase("done"), 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [skipImmediate]);

  if (phase === "done") return null;

  function handleSkip() {
    setPhase("exit");
    setTimeout(() => setPhase("done"), 650);
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === "exit" ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-label="Loading Gaintpro Software Technologies"
    >
      <div className="flex flex-col items-center text-center">
        {/* Clean Logo Reveal */}
        <div
          className={`transition-all duration-1000 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-95 translate-y-3"
              : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          <img
            src={gaintproLogo}
            alt="Gaintpro Software Technologies"
            className="h-16 w-auto object-contain sm:h-24"
          />
        </div>

        {/* Minimal Tagline */}
        <p
          className={`mt-5 font-heading text-xs font-semibold uppercase tracking-[0.28em] text-slate-500 transition-all duration-1000 delay-300 ease-out sm:text-sm ${
            phase === "enter"
              ? "opacity-0 translate-y-2"
              : "opacity-100 translate-y-0"
          }`}
        >
          Software &bull; Geospatial &bull; Operations
        </p>

        {/* Sleek 2px Hairline Bar */}
        <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-slate-100 sm:w-64">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-blue-600 transition-all duration-[2700ms] ease-out"
            style={{ width: phase === "enter" ? "0%" : "100%" }}
          />
        </div>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 right-8 text-xs font-medium text-slate-400 transition-colors hover:text-blue-600 cursor-pointer"
      >
        Skip &rarr;
      </button>
    </div>
  );
}
