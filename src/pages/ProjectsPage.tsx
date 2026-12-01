import { useState } from "react";
import { BottomCta } from "@/components/PageBanner";
import { CASE_STUDIES, INHOUSE_PRODUCTS } from "@/data/siteData";
import { CheckCircle2, ArrowRight, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import projectsBg from "../assets/projects-bg.jpg";

const FILTER_TABS = [
  { id: "all", label: "All Projects" },
  { id: "software", label: "Software & Cloud" },
  { id: "gis", label: "ArcGIS Mapping" },
  { id: "ops", label: "Voice & Staffing" },
] as const;

type FilterId = (typeof FILTER_TABS)[number]["id"];

function matchesFilter(category: string, filter: FilterId) {
  if (filter === "all") return true;
  if (filter === "software") {
    return (
      category.includes("ERP") ||
      category.includes("Web") ||
      category.includes("Cloud")
    );
  }
  if (filter === "gis") return category.includes("ArcGIS");
  return category.includes("Voice") || category.includes("Staffing");
}

export function ProjectsPage({ onOpenConsult }: { onOpenConsult: (service?: string) => void }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const filteredStudies = CASE_STUDIES.filter((cs) =>
    matchesFilter(cs.category, filter)
  );

  return (
    <>
      {/* Projects Hero Banner with projects-bg.jpg */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <img
          src={projectsBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/88 via-white/65 to-white/25" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Measurable Impact Across Every Engagement
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              See how our teams solve operational bottlenecks across enterprise
              software, cloud modernization, ArcGIS mapping, and customer
              operations.
            </p>
          </div>

          {/* Floating Delivery Metrics Cards */}
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: "99.5%+", label: "GIS Spatial QA Accuracy" },
              { value: "94%+", label: "First-Call Voice Resolution" },
              { value: "99.98%", label: "Cloud Uptime Benchmark" },
              { value: "100%", label: "Client Code & Data Ownership" },
            ].map((m, idx) => (
              <div
                key={m.label}
                className="animate-fade-up rounded-2xl border border-white/80 bg-white/88 p-4 shadow-sm backdrop-blur-md sm:p-5"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <p className="font-heading text-2xl font-extrabold text-blue-600 sm:text-3xl">
                  {m.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Case Studies Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                  Featured Client Engagements
                </h2>
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Filter by domain to explore real challenges, solutions, and
                  measured outcomes.
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {FILTER_TABS.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-blue-50/60 hover:text-[#0B132B]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <div
            key={filter}
            className="animate-fade-in mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredStudies.map((cs) => (
              <article
                key={cs.title}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-sky-400" />
                  <div className="p-6">
                    <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                      {cs.category}
                    </span>
                    <h3 className="mt-3 font-heading text-xl font-bold leading-snug text-[#0B132B]">
                      {cs.title}
                    </h3>

                    <div className="mt-4 space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Challenge
                        </p>
                        <p className="mt-1 leading-relaxed text-slate-600">
                          {cs.problem}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Solution
                        </p>
                        <p className="mt-1 leading-relaxed text-slate-600">
                          {cs.solution}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-[#F7F9FC] p-5">
                  <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-white p-3.5">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                        Measured Outcome
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0B132B]">
                        {cs.outcome}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cs.tools.split(",").map((tool) => (
                      <span
                        key={tool.trim()}
                        className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600"
                      >
                        {tool.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* In-House Products Highlight */}
      <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                In-House Products
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                HRM Portal &amp; SnapBus
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Ready-to-customize platforms developed in-house—available for
                licensing and deployment.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {INHOUSE_PRODUCTS.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 120}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md sm:p-8">
                  <div>
                    <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {product.badge}
                    </span>
                    <h3 className="mt-3 font-heading text-2xl font-bold text-[#0B132B]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-blue-600">
                      {product.tagline}
                    </p>
                    <p className="mt-3 text-sm text-slate-600">
                      {product.description}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {product.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6">
                    <button
                      onClick={() =>
                        onOpenConsult(`${product.name} (In-House Product)`)
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
                    >
                      Book a Demo for {product.name}{" "}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <BottomCta
        onOpenConsult={() => onOpenConsult()}
        title="Want similar results for your organization?"
        description="Share your operational bottleneck or book a live demo of our in-house HRM Portal and SnapBus platforms with our delivery leads."
        primaryLabel="Start Your Project"
      />
    </>
  );
}
