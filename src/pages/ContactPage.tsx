import { useState } from "react";
import { ContactSection } from "@/components/ContactAndFooter";
import { ScopeEstimator } from "@/components/ScopeEstimator";
import { Reveal } from "@/components/Reveal";
import contactBg from "../assets/contact-bg.jpg";

export function ContactPage({ preselectedService }: { preselectedService?: string }) {
  const [selectedService, setSelectedService] = useState(preselectedService);
  const [prefillBrief, setPrefillBrief] = useState<string | undefined>(undefined);

  function handleApplyScope(svc: string, brief: string) {
    setSelectedService(svc);
    setPrefillBrief(brief);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      {/* Contact Page Hero Banner with contact-bg.jpg */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${contactBg})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Contact Us
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Let&apos;s Discuss Your Next Project
            </h1>
            <p className="mt-4 text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              Reach out to our Hyderabad team for custom software development,
              in-house products (HRM Portal &amp; SnapBus), ArcGIS mapping, or
              dedicated voice operations.
            </p>
          </div>
        </div>
      </section>

      <ScopeEstimator onApplyToForm={handleApplyScope} />

      <ContactSection
        preselectedService={selectedService}
        preselectedMessage={prefillBrief}
      />

      <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-xl font-extrabold text-[#0B132B] sm:text-2xl">
              What happens after you send an enquiry?
            </h2>
          </Reveal>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                time: "Within 24 Hours",
                title: "Initial Discovery Call",
                desc: "A project lead reviews your brief and schedules a quick call to clarify goals.",
              },
              {
                time: "Day 2 – 3",
                title: "Scope & Estimate",
                desc: "You receive a clear timeline, team structure, and commercial proposal.",
              },
              {
                time: "Week 1",
                title: "Project Kickoff",
                desc: "NDA signed, communication channels set up, and delivery begins.",
              },
            ].map((step, idx) => (
              <Reveal key={step.title} delay={idx * 100}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <span className="font-mono text-xs font-bold text-blue-600">
                    {step.time}
                  </span>
                  <h3 className="mt-2 font-heading text-base font-bold text-[#0B132B]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
