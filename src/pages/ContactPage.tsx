import { MapPin, ExternalLink } from "lucide-react";
import { ContactSection } from "@/components/ContactAndFooter";
import { Reveal } from "@/components/Reveal";
import contactBg from "../assets/contact-bg.jpg";

export function ContactPage({ preselectedService }: { preselectedService?: string }) {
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

      <ContactSection preselectedService={preselectedService} />

      {/* Office Location Map */}
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#F7F9FC] shadow-xs">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 bg-white p-6 sm:flex-row sm:items-center sm:px-8">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg font-extrabold text-[#0B132B] sm:text-xl">
                      Visit Our Hyderabad Office
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      3-3, 380, Subbaiah Chandra Bose Nagar, beside Pochamma Temple,
                      Kondapur, New Hafeezpet, Aditya Nagar, Hafeezpet, Hyderabad,
                      Telangana 500049
                    </p>
                  </div>
                </div>
                <a
                  href="https://maps.google.com/?cid=5423191792325828036"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B132B] transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                >
                  Open in Google Maps <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="relative h-[360px] w-full sm:h-[430px]">
                <iframe
                  title="Gaintpro Software Technologies Hyderabad Office Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d951.408687455652!2d78.36256502314636!3d17.477187500000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb936d8cf35671%3A0x4b430c33aa651dc4!2sLaxmi%20Narsimha%20nilayam!5e0!3m2!1sen!2sin!4v1797549532518!5m2!1sen!2sin"
                  className="h-full w-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
                <div className="pointer-events-auto absolute left-2.5 top-2.5 z-10 flex min-h-[188px] w-[268px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                  <div>
                    <p className="font-heading text-sm font-bold text-[#0B132B]">
                      Gaintpro Software Technologies
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      3-3, 380, Subbaiah Chandra Bose Nagar, beside Pochamma
                      Temple, Kondapur, New Hafeezpet, Aditya Nagar, Hafeezpet,
                      Hyderabad, Telangana 500049
                    </p>
                  </div>
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=Laxmi+Narsimha+nilayam%2C+3-3%2C+380%2C+Subbaiah+Chandra+Bose+Nagar%2C+Hafeezpet%2C+Hyderabad%2C+Telangana+500049"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Get Directions <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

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
