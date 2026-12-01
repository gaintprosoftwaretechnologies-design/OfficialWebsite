import { useEffect, useState } from "react";
import { Hero } from "@/components/Hero";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { BottomCta } from "@/components/PageBanner";
import { INHOUSE_PRODUCTS } from "@/data/siteData";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Clock,
  Handshake,
  LineChart,
  TrendingUp,
  Headset,
  Building2,
  MapPin,
  Award,
  CheckCircle2,
  Quote,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import whyBg from "../assets/why-bg.jpg";
import reviewsBg from "../assets/reviews-bg.jpg";
import { Reveal } from "@/components/Reveal";

const CLIENT_REVIEWS = [
  {
    quote:
      "Gaintpro replaced our scattered spreadsheets with a centralized ERP and billing portal in just eight weeks. Their Hyderabad team communicated clearly in every sprint.",
    name: "Raghavendra Rao",
    role: "Operations Director, Regional Distribution Group",
    tag: "Custom ERP",
  },
  {
    quote:
      "Their ArcGIS digitization and topology QA team delivered thousands of clean utility parcels ahead of schedule with over 99.5% accuracy on our first audit.",
    name: "Sneha Kulkarni",
    role: "GIS Project Lead, Infrastructure Advisory",
    tag: "ArcGIS Mapping",
  },
  {
    quote:
      "Setting up our inbound support and verification desk with Gaintpro cut missed calls dramatically. Their daily MIS reports give us complete visibility.",
    name: "Vikramaditya Nair",
    role: "Head of Customer Experience, B2B Services",
    tag: "Voice Operations",
  },
  {
    quote:
      "Our patient booking portal and automated lab notifications went live smoothly without disrupting clinic operations. Front-desk call volume dropped by half.",
    name: "Dr. Ananya Deshmukh",
    role: "Managing Partner, MedCore Diagnostics",
    tag: "Web & Mobile",
  },
  {
    quote:
      "Gaintpro migrated our legacy billing servers to AWS with zero downtime and set up automated daily backups. Peak-hour slowdowns are completely gone.",
    name: "Karthik Subramanian",
    role: "VP Engineering, FinEdge Solutions",
    tag: "Cloud & DevOps",
  },
  {
    quote:
      "We needed vetted full-stack and QA engineers on a tight deadline. Gaintpro screened and onboarded our team in under three weeks with great retention.",
    name: "Meera Krishnan",
    role: "Talent Acquisition Lead, NexaTech Systems",
    tag: "IT Staffing",
  },
];

export function HomePage({ onOpenConsult }: { onOpenConsult: (service?: string) => void }) {
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);

  useEffect(() => {
    if (reviewsPaused) return;
    const timer = setInterval(() => {
      setReviewIdx((prev) => (prev + 1) % CLIENT_REVIEWS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [reviewsPaused]);

  function prevReview() {
    setReviewIdx((prev) => (prev - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length);
  }

  function nextReview() {
    setReviewIdx((prev) => (prev + 1) % CLIENT_REVIEWS.length);
  }

  const visibleReviews = [0, 1, 2].map(
    (offset) => CLIENT_REVIEWS[(reviewIdx + offset) % CLIENT_REVIEWS.length]
  );
  return (
    <>
      <Hero onOpenConsult={() => onOpenConsult()} />
      <ServicesShowcase onOpenConsult={(svc) => onOpenConsult(svc)} />

      {/* In-House Products Section (HRM Portal & SnapBus) */}
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  In-House Products
                </span>
                <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl">
                  Ready-to-deploy platforms built by Gaintpro
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
                  Interested in licensing or customizing our in-house software for
                  your organization? Contact or call us for a live walkthrough.
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Explore all products &amp; work <ArrowRight className="h-4 w-4" />
              </Link>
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
                      Ideal for: <span className="text-slate-700 font-semibold">{product.idealFor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenConsult(`${product.name} (In-House Product)`)}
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

      {/* About Gaintpro Section - Full-viewport on desktop, rich & mobile-friendly */}
      <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-14 sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-6">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                About Gaintpro
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl">
                A trusted technology &amp; operations partner from Hyderabad
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                <strong>Gaintpro Software Technologies Private Limited</strong>{" "}
                helps growing enterprises modernize operations without juggling
                disconnected vendors. From custom ERP and web platforms to
                precision ArcGIS mapping and dedicated voice-process desks, our
                teams work as a unified extension of your business.
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Backed by structured governance, transparent reporting, and
                domain-trained specialists, we deliver measurable outcomes across
                every engagement.
              </p>

              {/* Key Company Snapshot Strip */}
              <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div>
                  <p className="font-heading text-lg font-extrabold text-blue-600 sm:text-xl">
                    2026
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    Incorporated
                  </p>
                </div>
                <div className="border-l border-slate-200 pl-3">
                  <p className="font-heading text-lg font-extrabold text-[#0B132B] sm:text-xl">
                    Hyderabad
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    Delivery Hub
                  </p>
                </div>
                <div className="border-l border-slate-200 pl-3">
                  <p className="font-heading text-lg font-extrabold text-[#0B132B] sm:text-xl">
                    100%
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    IP Ownership
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  Read Our Full Story <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  View Case Studies
                </Link>
              </div>
            </Reveal>

            <Reveal delay={140} className="grid gap-4 lg:col-span-6">
              {[
                {
                  icon: Building2,
                  title: "Registered Indian Corporate Entity",
                  detail:
                    "Gaintpro Software Technologies Pvt. Ltd. (CIN: U62099TS2026PTC212265), active under ROC Hyderabad.",
                  tag: "Compliant",
                },
                {
                  icon: MapPin,
                  title: "Hyderabad Delivery Headquarters",
                  detail:
                    "Operating from Serilingampally (Hafeezpet), serving enterprises across India and global markets.",
                  tag: "Location",
                },
                {
                  icon: Award,
                  title: "Unified Engineering & Operations",
                  detail:
                    "Software engineers, cloud specialists, ArcGIS analysts, and voice support teams under clear SLAs.",
                  tag: "Full-Service",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:p-6"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-heading text-base font-bold text-[#0B132B]">
                          {item.title}
                        </h3>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {item.tag}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why Gaintpro (6 Cards with Background Image - Full-viewport on desktop) */}
      <section className="relative overflow-hidden py-14 text-white sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center">
        <img
          src={whyBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B132B]/45 via-[#0B132B]/30 to-[#0B132B]/55" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-sky-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
                Why Gaintpro
              </span>
              <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
                Built on accountability, speed, and trust
              </h2>
              <p className="mt-2.5 text-sm text-slate-200 sm:text-base">
                Every engagement is backed by measurable SLAs, strict security, and
                transparent reporting.
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
            >
              About our company <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Clock,
                badge: "2-Week Sprints",
                title: "Predictable Delivery",
                desc: "Bi-weekly software demos and daily MIS reporting keep timelines transparent and on track.",
              },
              {
                icon: ShieldCheck,
                badge: "NDA + RBAC",
                title: "NDA & Data Security",
                desc: "Strict confidentiality agreements, role-based access control, and 100% client IP ownership.",
              },
              {
                icon: LineChart,
                badge: "99.5%+ QA",
                title: "SLA-Backed Quality",
                desc: "Multi-stage code reviews, ArcGIS topology QA/QC, and monitored voice quality audits.",
              },
              {
                icon: Handshake,
                badge: "Dedicated Lead",
                title: "Single Point of Contact",
                desc: "Dedicated project leads in Hyderabad who keep communication clear, fast, and direct.",
              },
              {
                icon: TrendingUp,
                badge: "On-Demand",
                title: "Flexible Scaling",
                desc: "Start with a focused project or scale dedicated engineering and ops teams as demand grows.",
              },
              {
                icon: Headset,
                badge: "Post-Launch SLA",
                title: "Long-Term Support",
                desc: "Ongoing maintenance, cloud monitoring, and continuous process optimization after go-live.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 70}>
                  <div className="h-full rounded-2xl border border-white/25 bg-[#0B132B]/65 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-sky-300/60 hover:bg-[#0B132B]/75">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/30 text-sky-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Simple 3-Step Client Journey - Clean white section */}
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              How We Work
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-[#0B132B] sm:text-4xl">
              From first call to live delivery
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              A clear, structured onboarding process designed to get your project
              moving within days—not months.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                time: "Day 1 – 2",
                title: "Discovery & Requirements",
                desc: "We understand your business goals, technical or operational bottlenecks, and target timelines.",
                bullets: [
                  "30-minute consultation with our lead",
                  "Workflow & data audit",
                  "Mutual NDA signed upfront",
                ],
              },
              {
                step: "02",
                time: "Day 3 – 5",
                title: "Scope, Team & Architecture",
                desc: "You receive a clear roadmap, milestone schedule, and dedicated team allocation.",
                bullets: [
                  "Fixed-scope or monthly team plan",
                  "System architecture & SLA targets",
                  "Transparent cost & timeline",
                ],
              },
              {
                step: "03",
                time: "Week 1 Onward",
                title: "Execution & Ongoing Support",
                desc: "Track steady progress through live demos, QA benchmarks, and post-launch maintenance.",
                bullets: [
                  "2-week sprints / daily MIS reports",
                  "Multi-stage QA & security checks",
                  "Dedicated post-launch SLA care",
                ],
              },
            ].map((item, idx) => (
              <Reveal key={item.step} delay={idx * 100}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-600">
                      STEP {item.step}
                    </span>
                    <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">
                      {item.time}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-xl font-bold text-[#0B132B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-slate-200/80 pt-4">
                  {item.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Client Reviews / Testimonials Carousel - Full-viewport on desktop */}
      <section className="relative overflow-hidden border-t border-slate-200/80 bg-white py-14 sm:py-20 lg:flex lg:min-h-[calc(100vh-104px)] lg:items-center">
        <img
          src={reviewsBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/75 via-white/45 to-white/30" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Client Reviews
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold text-[#0B132B] sm:text-4xl">
                Trusted by teams who value reliability
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
                What operations leads, founders, and project managers say about
                working with Gaintpro.
              </p>
            </div>

            {/* Left / Right Slide Arrows */}
            <div className="flex items-center gap-2.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={prevReview}
                aria-label="Previous client reviews"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 shadow-2xs transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextReview}
                aria-label="Next client reviews"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 shadow-2xs transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            key={reviewIdx}
            onMouseEnter={() => setReviewsPaused(true)}
            onMouseLeave={() => setReviewsPaused(false)}
            className="animate-slide-right mt-10 grid gap-6 md:grid-cols-3"
          >
            {visibleReviews.map((t, index) => (
              <div
                key={`${t.name}-${reviewIdx}`}
                className={`flex flex-col justify-between rounded-2xl border border-white/80 bg-white/92 p-6 shadow-md shadow-blue-950/5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${
                  index > 0 ? "hidden md:flex" : "flex"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {t.tag}
                    </span>
                  </div>
                  <Quote className="mt-5 h-6 w-6 text-blue-200" />
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="font-heading text-sm font-bold text-[#0B132B]">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Slide Dots */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {CLIENT_REVIEWS.map((r, idx) => (
              <button
                key={r.name}
                type="button"
                onClick={() => setReviewIdx(idx)}
                aria-label={`Go to review ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === reviewIdx ? "w-6 bg-blue-600" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      <BottomCta
        onOpenConsult={() => onOpenConsult()}
        title="Ready to build or scale with Gaintpro?"
        description="Talk directly with our Hyderabad team about custom software, cloud solutions, ArcGIS mapping, or our in-house HRM Portal & SnapBus platforms."
        primaryLabel="Book a Consultation"
      />
    </>
  );
}
