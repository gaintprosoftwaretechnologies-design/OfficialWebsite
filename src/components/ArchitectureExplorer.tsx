import { useState } from "react";
import {
  Layers,
  MonitorSmartphone,
  Server,
  Cloud,
  Map,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const ARCH_LAYERS = [
  {
    id: "frontend",
    step: "01",
    label: "Client & Mobile UI",
    icon: MonitorSmartphone,
    summary: "Fast, accessible, SEO-ready web interfaces and cross-platform mobile apps.",
    stack: ["React 19", "Next.js", "TypeScript", "Tailwind CSS", "React Native / Flutter"],
    deliverables: [
      "Server-rendered & Core Web Vitals optimized UI",
      "Responsive dashboards with role-based views",
      "Offline-ready mobile workflows for field teams",
    ],
  },
  {
    id: "backend",
    step: "02",
    label: "APIs & Business Logic",
    icon: Server,
    summary: "Modular REST & GraphQL backends engineered for ERP, CRM, and high-throughput transactions.",
    stack: ["Node.js", "Express / NestJS", "Python / FastAPI", "PostgreSQL", "MongoDB", "Redis"],
    deliverables: [
      "Clean, documented REST APIs with JWT/RBAC auth",
      "ACID-compliant billing, payroll & inventory ledgers",
      "Automated webhooks & third-party ERP integrations",
    ],
  },
  {
    id: "cloud",
    step: "03",
    label: "Cloud & DevOps",
    icon: Cloud,
    summary: "Containerized, zero-downtime infrastructure with automated CI/CD and observability.",
    stack: ["AWS", "Microsoft Azure", "Docker", "Kubernetes", "GitHub Actions", "Cloudflare"],
    deliverables: [
      "Automated CI/CD pipelines & staging environments",
      "99.9% uptime monitoring & automated daily backups",
      "CDN edge caching & DDoS protection",
    ],
  },
  {
    id: "gis",
    step: "04",
    label: "ArcGIS & Geospatial",
    icon: Map,
    summary: "Enterprise geospatial digitization, CAD-to-GIS conversion, and topology QA/QC.",
    stack: ["ArcGIS Pro", "ArcGIS Enterprise", "PostGIS", "QGIS", "GeoJSON / Shapefile"],
    deliverables: [
      "99.5%+ spatial & attribute accuracy via multi-stage QA",
      "Utility, telecom & land-parcel geodatabase modeling",
      "Custom web-map dashboards & spatial analytics",
    ],
  },
  {
    id: "security",
    step: "05",
    label: "Security & Governance",
    icon: ShieldCheck,
    summary: "Enterprise confidentiality, mutual NDAs, and 100% client IP ownership from day one.",
    stack: ["Mutual NDA", "RBAC", "TLS 1.3 Encryption", "Audit Logs", "100% Client IP"],
    deliverables: [
      "Isolated client repositories & environments",
      "Strict access control across software & BPO teams",
      "Full source code & documentation handover",
    ],
  },
];

export function ArchitectureExplorer() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = ARCH_LAYERS[activeIdx];
  const ActiveIcon = active.icon;

  return (
    <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
            <Layers className="h-4 w-4" />
            Interactive Architecture Explorer
          </div>
          <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
            How We Engineer End-to-End Systems
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Select any layer below to inspect the technologies, engineering
            practices, and deliverables behind our platforms.
          </p>
        </Reveal>

        {/* Stepper Pills */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ARCH_LAYERS.map((layer, idx) => {
            const Icon = layer.icon;
            const isSelected = idx === activeIdx;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-blue-600 bg-white shadow-sm ring-1 ring-blue-600/20"
                    : "border-slate-200 bg-white/75 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-bold text-blue-600">
                    {layer.step}
                  </span>
                  <p className="font-heading text-xs font-bold text-[#0B132B] sm:text-sm">
                    {layer.label}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Layer Detail Card */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <ActiveIcon className="h-3.5 w-3.5" />
                Layer {active.step} &mdash; {active.label}
              </div>
              <h3 className="mt-3 font-heading text-xl font-extrabold text-[#0B132B] sm:text-2xl">
                {active.summary}
              </h3>

              <div className="mt-5 flex flex-wrap gap-2">
                {active.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-slate-200 bg-[#F7F9FC] px-3 py-1.5 font-mono text-xs font-medium text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-5 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Key Deliverables
              </p>
              <ul className="mt-3 space-y-2.5">
                {active.deliverables.map((d) => (
                  <li
                    key={d}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
