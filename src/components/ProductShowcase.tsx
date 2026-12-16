import { useState } from "react";
import {
  Users,
  Bus,
  CheckCircle2,
  CalendarCheck,
  Wallet,
  MapPin,
  Ticket,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

type ProductKey = "hrm" | "snapbus";

const PRODUCT_TABS: Record<
  ProductKey,
  {
    name: string;
    subtitle: string;
    modules: {
      id: string;
      label: string;
      metricLabel: string;
      metricValue: string;
      rows: { title: string; detail: string; status: string }[];
      highlights: string[];
    }[];
  }
> = {
  hrm: {
    name: "HRM Portal",
    subtitle: "End-to-end HR, attendance, shift scheduling & automated payroll",
    modules: [
      {
        id: "attendance",
        label: "Attendance & Shifts",
        metricLabel: "Shift Compliance",
        metricValue: "99.2%",
        rows: [
          { title: "Engineering & GIS Team", detail: "9:30 AM – 6:30 PM IST", status: "Active (42/42)" },
          { title: "Voice Operations (Shift A)", detail: "8:00 AM – 5:00 PM IST", status: "On Time (98%)" },
          { title: "Leave & Comp-Off Queue", detail: "Manager 1-click approval", status: "3 Pending" },
        ],
        highlights: [
          "Geo-fenced & biometric attendance sync",
          "Multi-shift roster & overtime rules",
          "Instant leave balance & holiday calendar",
        ],
      },
      {
        id: "payroll",
        label: "Automated Payroll",
        metricLabel: "Payslip Accuracy",
        metricValue: "100%",
        rows: [
          { title: "Monthly Salary Run", detail: "PF, ESI, PT & TDS auto-computed", status: "Ready" },
          { title: "Bank Payout Export", detail: "NEFT / IMPS batch sheet", status: "Generated" },
          { title: "Employee Self-Service", detail: "Form-16 & PDF payslips", status: "Enabled" },
        ],
        highlights: [
          "One-click monthly payroll processing",
          "Statutory compliance (PF / ESI / TDS)",
          "Downloadable payslips & tax declarations",
        ],
      },
      {
        id: "onboarding",
        label: "Onboarding & Docs",
        metricLabel: "Onboarding Time",
        metricValue: "< 15 min",
        rows: [
          { title: "Digital Offer & KYC", detail: "PAN, Aadhaar & bank verification", status: "Verified" },
          { title: "Asset & Role Mapping", detail: "Laptop, ID card & RBAC access", status: "Assigned" },
          { title: "Department Directory", detail: "Org chart & reporting managers", status: "Live" },
        ],
        highlights: [
          "Paperless employee onboarding workflow",
          "Role-based access control (RBAC)",
          "Centralized document & appraisal vault",
        ],
      },
    ],
  },
  snapbus: {
    name: "SnapBus",
    subtitle: "Smart bus ticketing, route scheduling & live seat reservation",
    modules: [
      {
        id: "seatmap",
        label: "Live Seat Map",
        metricLabel: "Booking Speed",
        metricValue: "< 8 sec",
        rows: [
          { title: "AC Sleeper (2+1) — Coach A", detail: "30 Berths • Lower & Upper", status: "22 Available" },
          { title: "Multi-Channel Sync", detail: "Web, App & Counter Agents", status: "Real-Time" },
          { title: "Dynamic Fare Rules", detail: "Weekend & peak pricing", status: "Active" },
        ],
        highlights: [
          "Interactive lower/upper deck seat selection",
          "Zero double-booking with instant lock",
          "QR-code e-tickets via SMS & WhatsApp",
        ],
      },
      {
        id: "routes",
        label: "Routes & Fleet",
        metricLabel: "Active Corridors",
        metricValue: "24×7",
        rows: [
          { title: "Hyderabad → Vijayawada", detail: "6 Daily Departures • 5 Boarding Pts", status: "On Schedule" },
          { title: "Hyderabad → Bengaluru", detail: "Overnight Express • GPS Linked", status: "84% Filled" },
          { title: "Crew & Bus Allocation", detail: "Driver, conductor & maintenance log", status: "Assigned" },
        ],
        highlights: [
          "Multi-stop boarding & dropping point setup",
          "Live GPS trip & ETA tracking",
          "Automated trip sheets & manifest export",
        ],
      },
      {
        id: "revenue",
        label: "Counter & Revenue MIS",
        metricLabel: "Reconciliation",
        metricValue: "Instant",
        rows: [
          { title: "Agent Counter Bookings", detail: "Commission & wallet ledger", status: "Synced" },
          { title: "UPI / Card / Cash Split", detail: "Daily shift-end settlement", status: "Balanced" },
          { title: "Cancellation & Refunds", detail: "Policy-based auto-refunds", status: "Automated" },
        ],
        highlights: [
          "Daily route-wise revenue & occupancy reports",
          "Agent commission & credit limit controls",
          "GST-ready booking & settlement invoices",
        ],
      },
    ],
  },
};

export function ProductShowcase({
  onRequestDemo,
}: {
  onRequestDemo: (service: string) => void;
}) {
  const [product, setProduct] = useState<ProductKey>("hrm");
  const [moduleIdx, setModuleIdx] = useState(0);

  const current = PRODUCT_TABS[product];
  const activeMod = current.modules[moduleIdx] ?? current.modules[0];

  function switchProduct(next: ProductKey) {
    setProduct(next);
    setModuleIdx(0);
  }

  return (
    <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Interactive Product Preview
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Explore HRM Portal &amp; SnapBus Workflows
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                Switch between our two ready-to-deploy, white-label platforms to
                preview how core modules operate in production.
              </p>
            </div>

            {/* Product Switcher */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => switchProduct("hrm")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  product === "hrm"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0B132B]"
                }`}
              >
                <Users className="h-4 w-4" />
                HRM Portal
              </button>
              <button
                type="button"
                onClick={() => switchProduct("snapbus")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  product === "snapbus"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0B132B]"
                }`}
              >
                <Bus className="h-4 w-4" />
                SnapBus
              </button>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left Module Selector */}
          <div className="space-y-3 lg:col-span-4">
            {current.modules.map((mod, idx) => {
              const Icon =
                product === "hrm"
                  ? idx === 0
                    ? CalendarCheck
                    : idx === 1
                    ? Wallet
                    : Users
                  : idx === 0
                  ? Ticket
                  : idx === 1
                  ? MapPin
                  : BarChart3;

              const active = idx === moduleIdx;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setModuleIdx(idx)}
                  className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    active
                      ? "border-blue-600 bg-white shadow-sm"
                      : "border-slate-200 bg-white/70 hover:border-blue-300 hover:bg-white"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      active
                        ? "bg-blue-600 text-white"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-[#0B132B]">
                      {mod.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {mod.metricLabel}:{" "}
                      <span className="font-semibold text-blue-600">
                        {mod.metricValue}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onRequestDemo(`${current.name} (In-House Product)`)}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B132B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
            >
              Request {current.name} Demo <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Interactive Mock Console */}
          <div className="lg:col-span-8">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
                    {current.name} &bull; {activeMod.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{current.subtitle}</p>
                </div>
                <div className="rounded-xl bg-blue-50 px-3.5 py-2 text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {activeMod.metricLabel}
                  </p>
                  <p className="font-heading text-lg font-extrabold text-blue-700">
                    {activeMod.metricValue}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {activeMod.rows.map((row) => (
                  <div
                    key={row.title}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0B132B]">
                        {row.title}
                      </p>
                      <p className="text-xs text-slate-600">{row.detail}</p>
                    </div>
                    <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-2.5 border-t border-slate-200/80 pt-5 sm:grid-cols-3">
                {activeMod.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
