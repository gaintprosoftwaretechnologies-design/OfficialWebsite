import { useState, useEffect, FormEvent } from "react";
import { Link } from "react-router-dom";
import { MapPin, Mail, Clock, CheckCircle2, Send, X, Loader2, Phone } from "lucide-react";
import { Reveal } from "@/components/Reveal";

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}
import gaintproLogo from "../assets/gaintpro-logo.png";
import gaintproWordmark from "../assets/gaintpro-wordmark.png";

const WEB3FORMS_KEY =
  (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) ||
  "452bf7a7-4cce-4110-a92b-f25619312da1";

export async function submitEnquiry(payload: {
  source: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  message: string;
}) {
  const formData = new FormData();
  formData.append("access_key", WEB3FORMS_KEY);
  formData.append(
    "subject",
    `[Gaintpro ${payload.source}] ${payload.service} - ${payload.name}`
  );
  formData.append("from_name", "Gaintpro Website");
  formData.append("source", payload.source);
  formData.append("name", payload.name);
  formData.append("email", payload.email);
  if (payload.phone) formData.append("phone", payload.phone);
  if (payload.company) formData.append("company", payload.company);
  formData.append("service", payload.service);
  formData.append("message", payload.message);

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as { success?: boolean; message?: string };
  if (!res.ok || !data.success) {
    throw new Error(data.message || "Failed to send enquiry. Please try again.");
  }
  return { ok: true, mode: "live" as const };
}

export function ContactSection({
  preselectedService,
  preselectedMessage,
}: {
  preselectedService?: string;
  preselectedMessage?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [service, setService] = useState(preselectedService || "Custom Software & ERP");
  const [message, setMessage] = useState(preselectedMessage || "");

  useEffect(() => {
    if (preselectedService) setService(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedMessage) {
      setSubmitted(false);
      setMessage(preselectedMessage);
    }
  }, [preselectedMessage]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await submitEnquiry({
        source: "Contact Form",
        name,
        email,
        phone,
        company,
        service,
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="contact" className="scroll-mt-24 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Company & Contact Info */}
          <Reveal direction="left" className="lg:col-span-5">
            <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Get in Touch
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl">
              Reach our Hyderabad team
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Whether you need custom software, ArcGIS mapping, or a dedicated voice
              process team, we&apos;ll respond within one business day with a clear plan.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">Registered Office</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Serilingampally (Hafeezpet), Hyderabad, Telangana, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">Phone / Call Us</p>
                  <a
                    href="tel:+917842244867"
                    className="mt-0.5 inline-block text-sm font-medium text-blue-600 transition-colors hover:underline"
                  >
                    +91-7842244867
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">Email</p>
                  <div className="mt-0.5 flex flex-col gap-0.5 text-sm text-slate-600">
                    <a
                      href="mailto:info@gaintpro.in"
                      className="transition-colors hover:text-blue-600"
                    >
                      info@gaintpro.in
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">Business Hours</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Monday – Saturday, 9:30 AM – 6:30 PM IST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <LinkedInIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B132B]">LinkedIn</p>
                  <a
                    href="https://in.linkedin.com/company/gaint-pro-software-technologies"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-sm font-medium text-blue-600 hover:underline"
                  >
                    Gaintpro Software Technologies
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: Clean Inquiry Form */}
          <Reveal direction="right" delay={120} className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-[#F7F9FC] p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-bold text-[#0B132B]">
                    Inquiry received!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    Thank you, <span className="font-semibold">{name || "there"}</span>.
                    Our team will review your{" "}
                    <span className="font-semibold">{service}</span> request and reach out
                    shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setPhone("");
                      setCompany("");
                      setMessage("");
                    }}
                    className="mt-6 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rajesh Kumar"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Your organization"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Service Needed
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option>Custom Software &amp; ERP</option>
                      <option>HRM Portal (In-House Product)</option>
                      <option>SnapBus (In-House Product)</option>
                      <option>Web &amp; Mobile Apps</option>
                      <option>Cloud &amp; DevOps</option>
                      <option>ArcGIS Mapping</option>
                      <option>Voice Process &amp; BPO</option>
                      <option>Consulting &amp; Staffing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Project Brief *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us briefly about your project requirements..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  {error && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {loading ? "Sending..." : "Send Enquiry"}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer({ onOpenConsult: _onOpenConsult }: { onOpenConsult?: () => void }) {
  return (
    <footer className="border-t border-slate-200 bg-[#F7F9FC] text-slate-600">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-6 sm:pb-14 sm:pt-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center group">
              <img
                src={gaintproLogo}
                alt="Gaintpro Software Technologies"
                className="h-14 w-auto object-contain mix-blend-multiply sm:h-20 transition-transform group-hover:scale-[1.02]"
              />
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-slate-600">
              Enterprise software engineering, cloud solutions, ArcGIS mapping,
              and customer support operations from Hyderabad, India.
            </p>
            <p className="mt-3 font-mono text-xs text-slate-400">
              CIN: U62099TS2026PTC212265
            </p>
          </div>

          {/* Services & Company: side-by-side 2 columns on mobile, separate cols on desktop */}
          <div className="grid grid-cols-2 gap-6 border-t border-slate-200/80 pt-7 lg:col-span-5 lg:border-t-0 lg:pt-0">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0B132B]">
                Services
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li><Link to="/services?service=custom-software#services" className="transition-colors hover:text-blue-600">Custom Software &amp; ERP</Link></li>
                <li><Link to="/services?service=web-mobile#services" className="transition-colors hover:text-blue-600">Web &amp; Mobile Apps</Link></li>
                <li><Link to="/services?service=cloud-devops#services" className="transition-colors hover:text-blue-600">Cloud &amp; DevOps</Link></li>
                <li><Link to="/services?service=arcgis-mapping#services" className="transition-colors hover:text-blue-600">ArcGIS Mapping</Link></li>
                <li><Link to="/services?service=voice-process#services" className="transition-colors hover:text-blue-600">Voice Process &amp; BPO</Link></li>
                <li><Link to="/services?service=consulting-staffing#services" className="transition-colors hover:text-blue-600">Consulting &amp; Staffing</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0B132B]">
                Company
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                <li><Link to="/" className="transition-colors hover:text-blue-600">Home</Link></li>
                <li><Link to="/about" className="transition-colors hover:text-blue-600">About Us</Link></li>
                <li><Link to="/solutions" className="transition-colors hover:text-blue-600">Solutions</Link></li>
                <li><Link to="/projects" className="transition-colors hover:text-blue-600">Projects</Link></li>
                <li><Link to="/careers" className="transition-colors hover:text-blue-600">Careers</Link></li>
                <li><Link to="/contact" className="transition-colors hover:text-blue-600">Contact</Link></li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div className="border-t border-slate-200/80 pt-7 lg:col-span-3 lg:border-t-0 lg:pt-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B132B]">
              Contact
            </p>
            <ul className="mt-3.5 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>Serilingampally (Hafeezpet), Hyderabad, Telangana</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <a
                  href="tel:+917842244867"
                  className="transition-colors hover:text-blue-600"
                >
                  +91-7842244867
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div className="flex flex-col gap-1">
                  <a
                    href="mailto:info@gaintpro.in"
                    className="transition-colors hover:text-blue-600"
                  >
                    info@gaintpro.in
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>Mon – Sat, 9:30 AM – 6:30 PM IST</span>
              </li>
              <li className="flex items-start gap-2.5">
                <LinkedInIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <a
                  href="https://in.linkedin.com/company/gaint-pro-software-technologies"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-blue-600"
                >
                  LinkedIn Profile
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Brand Wordmark Watermark */}
        <div
          aria-hidden="true"
          className="mt-10 select-none sm:mt-14"
        >
          <div
            className="h-10 w-full max-w-[340px] bg-gradient-to-r from-slate-300 via-blue-300/80 to-sky-400/75 sm:h-14 sm:max-w-[520px] lg:h-16 lg:max-w-[600px]"
            style={{
              WebkitMaskImage: `url(${gaintproWordmark})`,
              maskImage: `url(${gaintproWordmark})`,
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskPosition: "left center",
              maskPosition: "left center",
            }}
          />
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <p>
            &copy; 2026 Gaintpro Software Technologies Private Limited. All rights
            reserved.
          </p>
          <p>Hyderabad, Telangana, India</p>
        </div>
      </div>
    </footer>
  );
}

export function ConsultModal({
  open,
  initialService,
  onClose,
}: {
  open: boolean;
  initialService?: string;
  onClose: () => void;
}) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState(initialService || "");
  const [brief, setBrief] = useState("");

  if (!open) return null;

  async function handleModalSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await submitEnquiry({
        source: "Discovery Call Modal",
        name,
        email,
        phone,
        service: area || initialService || "General Consultation",
        message: brief,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="animate-scale-in relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          onClick={() => {
            setSent(false);
            setError(null);
            onClose();
          }}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {sent ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-heading text-xl font-bold text-[#0B132B]">
              Discovery Call Requested
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              We&apos;ve logged your request and will email you calendar slots within 1
              business day.
            </p>
            <button
              onClick={() => {
                setSent(false);
                setName("");
                setEmail("");
                setBrief("");
                onClose();
              }}
              className="mt-6 rounded-xl bg-[#0B132B] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="font-heading text-xl font-bold text-[#0B132B]">
              Book a Free Discovery Call
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Share your project goal and we&apos;ll connect you with our solutions lead.
            </p>
            <form onSubmit={handleModalSubmit} className="mt-5 space-y-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work Email *"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number *"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={area || initialService || ""}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Project area (e.g. Custom ERP, ArcGIS Mapping, Voice Process)"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <textarea
                rows={3}
                required
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Brief project summary *"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              {error && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Submitting..." : "Confirm Discovery Request"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
