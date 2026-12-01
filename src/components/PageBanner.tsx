import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import reviewsBg from "../assets/reviews-bg.jpg";
import { Reveal } from "@/components/Reveal";

export function PageBanner({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="border-b border-slate-200/80 bg-gradient-to-b from-blue-50/70 via-white to-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
            {eyebrow}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}

export function BottomCta({
  onOpenConsult,
  title = "Ready to start your next project?",
  description = "Talk directly with our Hyderabad delivery team about custom software development, cloud solutions, ArcGIS mapping, or dedicated voice operations.",
  primaryLabel = "Book a Consultation",
}: {
  onOpenConsult: () => void;
  title?: string;
  description?: string;
  primaryLabel?: string;
}) {
  return (
    <section className="relative flex items-center overflow-hidden border-t border-slate-200/80 bg-white py-16 sm:py-24 lg:min-h-[calc(100vh-104px)]">
      <img
        src={reviewsBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -scale-y-100 object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-white/45 to-white/75" />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-3xl border border-white/80 bg-white/82 px-6 py-12 text-center shadow-xl shadow-blue-950/10 backdrop-blur-md sm:px-12 sm:py-16">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {description}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={onOpenConsult}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md sm:w-auto cursor-pointer"
            >
              {primaryLabel} <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="tel:+917842244867"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-6 py-3.5 text-sm font-semibold text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-100 sm:w-auto"
            >
              <Phone className="h-4 w-4" /> Call +91-7842244867
            </a>
            <Link
              to="/contact"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/50 sm:w-auto"
            >
              Contact Us
            </Link>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
