import { useState } from "react";
import { Link } from "react-router-dom";
import { BottomCta } from "@/components/PageBanner";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { ProductShowcase } from "@/components/ProductShowcase";
import { ENGAGEMENT_MODELS, INHOUSE_PRODUCTS, SERVICE_FAQS } from "@/data/siteData";
import { CheckCircle2, ChevronDown, ArrowRight, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import servicesBg from "../assets/services-bg.jpg";

export function ServicesPage({ onOpenConsult }: { onOpenConsult: (service?: string) => void }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Services Page Hero Banner with services-bg.jpg */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${servicesBg})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/90 via-white/72 to-white/35" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Software, Geospatial &amp; Operational Services
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore our full-service delivery capabilities—from custom ERP and
              web applications to Cloud, ArcGIS mapping, and dedicated customer
              support teams.
            </p>
          </div>
        </div>
      </section>

      <ServicesShowcase onOpenConsult={onOpenConsult} />

      {/* In-House Products Section on Services Page */}
      <section className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                In-House Products
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Ready-to-deploy platforms: HRM Portal &amp; SnapBus
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                In addition to custom builds, we license and customize our own
                in-house software products for businesses ready to launch fast.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {INHOUSE_PRODUCTS.map((product, idx) => (
              <Reveal key={product.id} delay={idx * 120}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-[#F7F9FC] p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md sm:p-8">
                <div>
                  <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {product.badge}
                  </span>
                  <h3 className="mt-4 font-heading text-2xl font-extrabold text-[#0B132B]">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-blue-600">
                    {product.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {product.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-200/80 pt-5">
                    {product.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5">
                  <p className="text-xs font-medium text-slate-500">
                    Ideal for:{" "}
                    <span className="font-semibold text-slate-700">
                      {product.idealFor}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenConsult(`${product.name} (In-House Product)`)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 cursor-pointer"
                    >
                      Request Demo <ArrowRight className="h-4 w-4" />
                    </button>
                    <Link
                      to="/contact"
                      className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProductShowcase onRequestDemo={onOpenConsult} />

      {/* Engagement Models */}
      <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                How You Can Work With Us
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Simple, flexible ways to hire Gaintpro
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Choose whether you need a one-time project, a dedicated monthly
                team, or ongoing daily support.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {ENGAGEMENT_MODELS.map((model, idx) => (
              <Reveal key={model.title} delay={idx * 100}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                <div>
                  <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {model.badge}
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-bold text-[#0B132B]">
                    {model.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {model.description}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {model.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => onOpenConsult(model.title)}
                  className="mt-6 w-full rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-600 hover:text-white cursor-pointer"
                >
                  Inquire about {model.title}
                </button>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions - 2-Column Enterprise Layout */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Info Column */}
            <Reveal className="lg:col-span-5">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Governance &amp; FAQs
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Clear answers on intellectual property, NDA &amp; security
                compliance, multi-stage QA standards, and how we scale with your
                business.
              </p>

              <div className="mt-8 rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-[#0B132B]">
                      Enterprise-Grade Standards
                    </p>
                    <p className="text-xs text-slate-500">
                      NDA protected • 100% IP handover • SLA backed
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-600">
                  Have a specific security, compliance, or architecture question
                  for your project?
                </p>
                <button
                  type="button"
                  onClick={() => onOpenConsult("Technical & Compliance Inquiry")}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  Ask Our Solutions Lead <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Reveal>

            {/* Right Accordion Column */}
            <Reveal delay={120} className="space-y-3 lg:col-span-7">
              {SERVICE_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                const num = String(idx + 1).padStart(2, "0");
                return (
                  <div
                    key={faq.q}
                    className={`rounded-2xl border transition-all ${
                      isOpen
                        ? "border-blue-300 bg-blue-50/40 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer sm:px-6"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`font-mono text-xs font-bold ${
                            isOpen ? "text-blue-600" : "text-slate-400"
                          }`}
                        >
                          {num}
                        </span>
                        <span className="font-heading text-sm font-bold text-[#0B132B] sm:text-base">
                          {faq.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-blue-600" : "text-slate-400"
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="animate-fade-in border-t border-blue-100 px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pl-14">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </Reveal>
          </div>
        </div>
      </section>

      <BottomCta
        onOpenConsult={() => onOpenConsult()}
        title="Need a tailored service plan or product demo?"
        description="Whether you need a one-time project, a dedicated monthly team, or a live walkthrough of HRM Portal & SnapBus, we'll share a clear scope within 1 business day."
        primaryLabel="Request Service Proposal"
      />
    </>
  );
}
