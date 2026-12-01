import { BottomCta } from "@/components/PageBanner";
import {
  Building2,
  Target,
  Compass,
  Award,
  Users,
  ShieldCheck,
  MapPin,
  Code2,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/Reveal";
import aboutBg from "../assets/about-bg.png";

export function AboutPage({ onOpenConsult }: { onOpenConsult: () => void }) {
  return (
    <>
      {/* About Hero Banner with about-bg.png */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <img
          src={aboutBg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/92 via-white/75 to-white/35" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Technology &amp; Operations Built Around Client Outcomes
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Gaintpro Software Technologies Private Limited is a Hyderabad-based
              technology and managed operations company helping businesses build
              reliable software, clean geospatial data, and responsive customer
              support.
            </p>
          </div>
        </div>
      </section>

      {/* Company Story + Vision & Mission */}
      <section className="border-b border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal direction="left" className="lg:col-span-6">
              <h2 className="font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Who We Are
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Incorporated in February 2026 in Hyderabad, Telangana, Gaintpro
                Software Technologies was founded to solve a common problem
                growing companies face: having to coordinate separate vendors for
                software engineering, geospatial mapping, cloud hosting, and
                customer operations.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Operating alongside our consulting and talent ecosystem, we bring
                software developers, ArcGIS specialists, and trained voice-process
                teams together under clear SLAs and transparent project governance.
              </p>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
              <Reveal delay={100}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Target className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#0B132B]">
                    Our Mission
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Deliver dependable, maintainable software and precision-driven
                    operational teams that help clients scale without complexity.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={180}>
                <div className="h-full rounded-2xl border border-slate-200 bg-[#F7F9FC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B132B] text-sky-400">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-[#0B132B]">
                    Our Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Be the most trusted long-term technology and operations
                    partner for growing enterprises across India and global
                    markets.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Corporate & Compliance Profile - Clean Light Enterprise Card */}
      <section className="border-b border-slate-200/80 bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <Reveal direction="left" className="lg:col-span-5">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Corporate Profile
              </span>
              <h2 className="mt-4 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Registered &amp; Compliant Indian Corporate Entity
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                We operate with full corporate transparency, formal SLAs, and
                clear documentation—giving enterprise and mid-market clients
                complete peace of mind.
              </p>
            </Reveal>

            <Reveal direction="right" delay={120} className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600" />
                <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  {[
                    {
                      icon: Building2,
                      label: "Legal Entity",
                      value: "Gaintpro Software Technologies Pvt. Ltd.",
                    },
                    {
                      icon: ShieldCheck,
                      label: "Corporate ID (CIN)",
                      value: "U62099TS2026PTC212265",
                    },
                    {
                      icon: Award,
                      label: "Registration",
                      value: "Active • ROC Hyderabad (Inc. Feb 2026)",
                    },
                    {
                      icon: MapPin,
                      label: "Headquarters",
                      value: "Serilingampally, Hafeezpet, Hyderabad",
                    },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-start gap-3.5 p-6 ${
                          idx >= 2 ? "sm:border-t sm:border-slate-100" : ""
                        }`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            {item.label}
                          </p>
                          <p className="mt-1 text-sm font-bold text-[#0B132B]">
                            {item.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values + Careers */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                What Drives Us
              </span>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                Our Core Values
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                The principles behind every line of code, GIS layer, and client
                interaction.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                num: "01",
                title: "Client-First Ownership",
                desc: "We treat your deadlines, uptime, and customer reputation as our own.",
              },
              {
                icon: Code2,
                num: "02",
                title: "Engineering Rigor",
                desc: "Clean architecture, automated backups, and multi-stage QA on every deliverable.",
              },
              {
                icon: MessageSquare,
                num: "03",
                title: "Radical Clarity",
                desc: "No hidden costs or vague status updates—just honest timelines and clear metrics.",
              },
              {
                icon: TrendingUp,
                num: "04",
                title: "Continuous Growth",
                desc: "We invest in practical training across modern software, GIS, and communication.",
              },
            ].map((val, idx) => {
              const Icon = val.icon;
              return (
                <Reveal key={val.title} delay={idx * 80}>
                  <div className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-transform duration-300 group-hover:scale-110">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-300">
                          {val.num}
                        </span>
                      </div>
                      <h3 className="mt-5 font-heading text-lg font-bold text-[#0B132B]">
                        {val.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {val.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={100}>
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-200 bg-blue-50/70 p-8 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#0B132B]">
                    Careers &amp; Talent Network
                  </h3>
                  <p className="mt-1 max-w-xl text-sm text-slate-600">
                    Looking to join our Hyderabad team or explore IT placement
                    &amp; interview readiness programs? Reach out to our HR &amp;
                    talent desk.
                  </p>
                </div>
              </div>
              <Link
                to="/contact"
                className="shrink-0 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Connect with Talent Desk
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <BottomCta
        onOpenConsult={onOpenConsult}
        title="Partner with a team built on accountability"
        description="Connect with our Hyderabad headquarters for long-term technology partnerships, dedicated staffing, or career opportunities."
        primaryLabel="Connect With Our Team"
      />
    </>
  );
}
