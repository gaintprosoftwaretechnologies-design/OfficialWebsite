import { useState } from "react";
import { Calculator, ArrowRight, Clock, Users, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const SERVICES = [
  "Custom Software & ERP",
  "HRM Portal (In-House Product)",
  "SnapBus (In-House Product)",
  "Web & Mobile Apps",
  "Cloud & DevOps",
  "ArcGIS Mapping",
  "Voice Process & BPO",
  "Consulting & Staffing",
];

const MODELS = [
  { id: "project", label: "One-Time Project", note: "Fixed scope & milestones" },
  { id: "dedicated", label: "Dedicated Monthly Team", note: "Embedded engineers / analysts" },
  { id: "support", label: "Ongoing Support & Ops", note: "SLA maintenance & 24×7 ops" },
] as const;

const TIMELINES = [
  { id: "fast", label: "2 – 4 Weeks (MVP / Rapid)", onboarding: "3 – 5 Business Days" },
  { id: "standard", label: "1 – 3 Months (Full Build)", onboarding: "5 – 7 Business Days" },
  { id: "enterprise", label: "3+ Months (Enterprise)", onboarding: "1 – 2 Weeks" },
] as const;

function getTeamRecommendation(service: string, modelId: string): string {
  if (service.includes("ArcGIS")) {
    return modelId === "dedicated"
      ? "GIS Lead + 2–5 ArcGIS Analysts + Multi-Stage QA/QC Reviewer"
      : "GIS Architect + Topology & Digitization Specialists";
  }
  if (service.includes("Voice Process")) {
    return "Operations Team Lead + Trained Inbound/Outbound Agents + Daily QA Auditor";
  }
  if (service.includes("HRM Portal") || service.includes("SnapBus")) {
    return "Product Specialist + White-Label Deployment & Customization Engineer";
  }
  if (service.includes("Cloud")) {
    return "Cloud Solutions Architect + DevOps / CI/CD Engineer";
  }
  return modelId === "dedicated"
    ? "Tech Lead + Full-Stack Engineers + QA & DevOps Support"
    : "Solution Architect + Full-Stack Engineers + QA Lead";
}

export function ScopeEstimator({
  onApplyToForm,
}: {
  onApplyToForm: (service: string, brief: string) => void;
}) {
  const [service, setService] = useState(SERVICES[0]);
  const [modelIdx, setModelIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(1);

  const selectedModel = MODELS[modelIdx];
  const selectedTimeline = TIMELINES[timelineIdx];
  const team = getTeamRecommendation(service, selectedModel.id);

  function handleApply() {
    const generatedBrief = [
      `Service: ${service}`,
      `Engagement Model: ${selectedModel.label} (${selectedModel.note})`,
      `Target Timeline: ${selectedTimeline.label}`,
      `Suggested Setup: ${team}`,
      "",
      "Additional Project Details:",
    ].join("\n");
    onApplyToForm(service, generatedBrief);
  }

  return (
    <section className="border-b border-slate-200/80 bg-[#F7F9FC] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  <Calculator className="h-3.5 w-3.5" />
                  Project Scope Estimator
                </span>
                <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                  Plan Your Engagement in 30 Seconds
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Select your service, model, and timeline to preview your team
                  setup and auto-fill the enquiry form below.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-12">
              {/* Left Controls */}
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    1. Select Service or Product
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SERVICES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setService(s)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                          service === s
                            ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                            : "border-slate-200 bg-[#F7F9FC] text-slate-700 hover:border-blue-300"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      2. Engagement Model
                    </label>
                    <div className="mt-2.5 space-y-2">
                      {MODELS.map((m, idx) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModelIdx(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            modelIdx === idx
                              ? "border-blue-600 bg-blue-50/70 text-[#0B132B]"
                              : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                          }`}
                        >
                          <span className="text-sm font-semibold">{m.label}</span>
                          <span className="text-[11px] text-slate-500">{m.note}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      3. Target Timeline
                    </label>
                    <div className="mt-2.5 space-y-2">
                      {TIMELINES.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTimelineIdx(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            timelineIdx === idx
                              ? "border-blue-600 bg-blue-50/70 text-[#0B132B]"
                              : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                          }`}
                        >
                          <span className="text-sm font-semibold">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Summary Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-blue-200/80 bg-[#F7F9FC] p-6 lg:col-span-5">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600">
                    Recommended Setup
                  </p>
                  <h3 className="mt-2 font-heading text-lg font-extrabold text-[#0B132B]">
                    {service}
                  </h3>

                  <div className="mt-5 space-y-3.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Team Structure
                        </p>
                        <p className="font-medium text-[#0B132B]">{team}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Kickoff &amp; Onboarding
                        </p>
                        <p className="font-medium text-[#0B132B]">
                          {selectedTimeline.onboarding}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Included Guarantees
                        </p>
                        <p className="font-medium text-[#0B132B]">
                          Mutual NDA &bull; 100% IP Ownership &bull; SLA Support
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApply}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  Apply Brief to Enquiry Form <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
