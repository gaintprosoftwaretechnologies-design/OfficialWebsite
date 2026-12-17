import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Layers, Map, Headphones, Activity } from "lucide-react";
import { Hero3DBackground } from "@/components/Hero3DBackground";

export function Hero({ onOpenConsult }: { onOpenConsult: () => void }) {
  const sectionRef = useRef<HTMLElement | null>(null);

  return (
    <section
      ref={sectionRef}
      className="relative flex items-center overflow-hidden border-b border-slate-200/80 bg-white lg:min-h-[calc(100vh-104px)]"
    >
      {/* Interactive 3D Glass Waves Background */}
      <Hero3DBackground containerRef={sectionRef} />
      {/* Gentle left-edge readability wash & bottom section blend */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/35 via-transparent to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8 lg:pb-10 lg:pt-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Client-focused value proposition */}
          <div className="lg:col-span-6 animate-fade-up">
            <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-[#0B132B] sm:text-5xl lg:text-[3.25rem]">
              Reliable Software &amp;{" "}
              <span className="text-blue-600">Business Solutions</span>{" "}
              Built for Scale.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Gaintpro Software Technologies helps growing enterprises streamline
              operations—combining custom software engineering, precision ArcGIS
              mapping, and dedicated customer support teams to deliver measurable
              results.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={onOpenConsult}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md active:scale-[0.99] cursor-pointer"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/solutions"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
              >
                Explore Solutions
              </Link>
            </div>

            {/* Trust bullets */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                End-to-end execution
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                SLA-backed quality
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Dedicated Hyderabad teams
              </span>
            </div>
          </div>

          {/* Right Column: Client Delivery Overview Card */}
          <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: "120ms" }}>
            <div className="animate-float-slow rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-blue-900/5 transition-transform duration-500 hover:-translate-y-1 sm:p-6">
              {/* Mock App Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span className="ml-2 font-mono text-xs text-slate-400">
                    gaintpro / client-delivery
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  <Activity className="h-3 w-3" /> Enterprise Ready
                </span>
              </div>

              {/* KPI Grid */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Software</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0B132B] sm:text-2xl">
                    ERP / Web
                  </p>
                  <span className="text-[11px] font-medium text-blue-600">
                    Custom Built
                  </span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <p className="text-xs font-medium text-slate-500">GIS Accuracy</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0B132B] sm:text-2xl">
                    99.5%
                  </p>
                  <span className="text-[11px] font-medium text-indigo-600">
                    ArcGIS QA/QC
                  </span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                  <p className="text-xs font-medium text-slate-500">Voice SLA</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0B132B] sm:text-2xl">
                    94%+
                  </p>
                  <span className="text-[11px] font-medium text-sky-600">
                    First-Call FCR
                  </span>
                </div>
              </div>

              {/* Active Workstreams List */}
              <div className="mt-5 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Core Service Capabilities
                </p>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 transition-colors hover:border-blue-200">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B132B]">
                        Custom Software, ERP &amp; Web Apps
                      </p>
                      <p className="text-xs text-slate-500">
                        Enterprise portals, billing systems, React &amp; mobile apps
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    Software
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 transition-colors hover:border-indigo-200">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Map className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B132B]">
                        ArcGIS Mapping &amp; Spatial Data
                      </p>
                      <p className="text-xs text-slate-500">
                        Digitization, parcel &amp; utility mapping, geodatabase QA
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    GIS
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 transition-colors hover:border-sky-200">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                      <Headphones className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B132B]">
                        Voice Process &amp; Customer Support
                      </p>
                      <p className="text-xs text-slate-500">
                        Inbound care, outbound verification &amp; daily MIS reporting
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
                    Support
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Capability Trust Strip */}
        <div className="mt-8 border-t border-slate-200/80 pt-5 sm:mt-10 sm:pt-6">
          <div className="text-center">
            <span className="inline-block rounded-full border border-slate-200/90 bg-white/95 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#0B132B] shadow-2xs">
              What We Deliver
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-3 lg:grid-cols-6">
            {[
              "Custom Software & ERP",
              "Web & Mobile Apps",
              "Cloud & DevOps",
              "ArcGIS Mapping",
              "Voice & BPO Support",
              "Consulting & Staffing",
            ].map((cap, idx) => (
              <div
                key={cap}
                style={{ animationDelay: `${200 + idx * 60}ms` }}
                className="animate-fade-up rounded-lg border border-slate-200/80 bg-white/95 px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 sm:text-sm"
              >
                {cap}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
