import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SERVICES } from "@/data/siteData";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export function ServicesShowcase({ onOpenConsult }: { onOpenConsult: (service?: string) => void }) {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get("service");
  const [activeId, setActiveId] = useState(() => {
    if (serviceParam && SERVICES.some((s) => s.id === serviceParam)) {
      return serviceParam;
    }
    return SERVICES[0].id;
  });

  useEffect(() => {
    if (serviceParam && SERVICES.some((s) => s.id === serviceParam)) {
      setActiveId(serviceParam);
      const timer = setTimeout(() => {
        document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [serviceParam]);

  const active = SERVICES.find((s) => s.id === activeId) ?? SERVICES[0];

  return (
    <section id="services" className="scroll-mt-24 bg-white py-14 sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              Our Services
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-[2.5rem] sm:leading-[1.15]">
              Everything Your Business Needs to Scale
            </h2>
            <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore our specialized teams across software engineering, cloud, ArcGIS
              mapping, and customer operations.
            </p>
          </div>
        </Reveal>

        {/* Interactive Pill Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2 sm:gap-3">
          {SERVICES.map((service) => {
            const isActive = service.id === active.id;
            return (
              <button
                key={service.id}
                onClick={() => setActiveId(service.id)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50/70 text-slate-600 hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#0B132B]"
                }`}
              >
                {service.label}
              </button>
            );
          })}
        </div>

        {/* Active Service Panel */}
        <div
          key={active.id}
          className="animate-fade-in mt-8 rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#F7F9FC] via-white to-blue-50/30 p-6 shadow-xs sm:p-10 lg:p-12"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Details */}
            <div className="lg:col-span-6">
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${active.accentBg} ${active.accentText} ${active.accentBorder}`}
              >
                {active.badge}
              </span>

              <h3 className="mt-4 font-heading text-2xl font-bold leading-snug text-[#0B132B] sm:text-3xl">
                {active.title}
              </h3>

              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {active.description}
              </p>

              <ul className="mt-6 space-y-3">
                {active.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-700 sm:text-base">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-slate-200/80 pt-6">
                <button
                  onClick={() => onOpenConsult(active.label)}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 cursor-pointer"
                >
                  Discuss {active.label}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="border-l border-slate-300 pl-5">
                  <p className="font-heading text-2xl font-extrabold text-[#0B132B]">
                    {active.outcomeMetric}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {active.outcomeLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Right UI / Workflow Preview */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-blue-900/5">
                <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-sky-400" />
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {active.division} Blueprint
                      </p>
                      <h4 className="mt-0.5 font-heading text-base font-bold text-[#0B132B]">
                        {active.previewTitle}
                      </h4>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      SLA Verified
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    {active.previewRows.map((row) => (
                      <div
                        key={row.name}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0B132B]">{row.name}</p>
                          <p className="mt-0.5 font-mono text-xs text-slate-500">
                            {row.metric}
                          </p>
                        </div>
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {row.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-xl bg-[#0B132B] px-4 py-3 text-xs text-slate-300">
                    <span>Quality &amp; Delivery Tracked</span>
                    <span className="font-mono text-sky-400">Dedicated Team</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
