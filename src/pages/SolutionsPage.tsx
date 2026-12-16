import { BottomCta } from "@/components/PageBanner";
import { INDUSTRIES, TECH_STACK } from "@/data/siteData";
import { Building2, Code2, Workflow, MonitorSmartphone, Server, Globe } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ArchitectureExplorer } from "@/components/ArchitectureExplorer";
import solutionsBg from "../assets/solutions-bg.jpg";

export function SolutionsPage({ onOpenConsult }: { onOpenConsult: () => void }) {
  return (
    <>
      {/* Solutions Hero Banner with solutions-bg.jpg */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${solutionsBg})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/88 via-white/65 to-white/25" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Industry-Focused Solutions &amp; Technology Ecosystem
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              We combine modern engineering frameworks, enterprise GIS tools, and
              structured operational workflows to solve real industry bottlenecks.
            </p>
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="border-b border-slate-200/80 bg-[#F7F9FC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Building2 className="h-4 w-4" />
              Industries We Serve
            </div>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
              Tailored to your sector&apos;s compliance &amp; scale
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((ind, idx) => (
              <Reveal key={ind.title} delay={idx * 70}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {ind.tag}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#0B132B]">
                    {ind.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {ind.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Integration & Modernization Matrix */}
      <section className="border-b border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Workflow className="h-4 w-4" />
              Modernization &amp; Integrations
            </div>
            <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
              Works seamlessly with your existing tools
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Accounting & Payment Gateways",
                desc: "GST-ready invoicing, Razorpay/Stripe payment links, and automated Tally/ERP sync.",
              },
              {
                title: "Cloud Telephony & CRM Sync",
                desc: "Connect inbound/outbound voice desks directly to Zoho, Freshdesk, HubSpot, or custom CRMs.",
              },
              {
                title: "CAD, Shapefile & Geodatabase Pipelines",
                desc: "Standardize field survey CSVs, AutoCAD drawings, and ArcGIS Enterprise spatial layers.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 100}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-sm">
                  <h3 className="font-heading text-lg font-bold text-[#0B132B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack - Clean Light Freshworks-Style Showcase */}
      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  <Code2 className="h-3.5 w-3.5" />
                  Tools &amp; Platforms
                </div>
                <h2 className="mt-4 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                  Proven technologies &amp; operational platforms
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-600">
                Battle-tested engineering frameworks, enterprise GIS suites, and
                cloud telephony platforms we work with daily.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TECH_STACK.map((stack, idx) => {
              const stackMeta = [
                {
                  icon: MonitorSmartphone,
                  subtitle: "Fast, responsive web & mobile interfaces",
                  topBorder: "border-t-blue-600",
                },
                {
                  icon: Server,
                  subtitle: "Scalable APIs, databases & cloud hosting",
                  topBorder: "border-t-indigo-600",
                },
                {
                  icon: Globe,
                  subtitle: "Enterprise spatial mapping & voice tools",
                  topBorder: "border-t-sky-500",
                },
              ][idx] ?? {
                icon: Code2,
                subtitle: "Enterprise delivery stack",
                topBorder: "border-t-blue-600",
              };
              const Icon = stackMeta.icon;

              return (
                <Reveal key={stack.group} delay={idx * 100}>
                  <div
                    className={`group h-full rounded-2xl border border-slate-200 border-t-4 ${stackMeta.topBorder} bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-bold text-[#0B132B]">
                          {stack.group}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {stackMeta.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                      {stack.items.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <ArchitectureExplorer />

      <BottomCta
        onOpenConsult={onOpenConsult}
        title="Looking for a solution built for your industry?"
        description="Discuss how we can integrate with your existing ERP, GIS spatial pipelines, or CRM workflows without disrupting daily operations."
        primaryLabel="Discuss Your Architecture"
      />
    </>
  );
}
