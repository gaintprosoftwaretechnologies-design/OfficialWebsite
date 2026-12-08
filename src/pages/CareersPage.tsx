import { useState, FormEvent } from "react";
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  Send,
  Loader2,
  Briefcase,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { submitEnquiry } from "@/components/ContactAndFooter";
import careersBg from "../assets/careers-bg.jpg";

export function CareersPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [experience, setExperience] = useState("");
  const [role, setRole] = useState("Software Development & Engineering");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const formattedMessage = [
        `Role / Area: ${role}`,
        experience ? `Experience: ${experience}` : null,
        portfolioUrl ? `Resume / Portfolio / LinkedIn: ${portfolioUrl}` : null,
        "",
        "Candidate Summary:",
        message,
      ]
        .filter((line) => line !== null)
        .join("\n");

      await submitEnquiry({
        source: "Careers Application",
        name,
        email,
        phone,
        service: `Careers - ${role}`,
        message: formattedMessage,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Careers Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${careersBg})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/88 to-white/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Careers at Gaintpro
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl">
              Build Your Career With Gaintpro Software Technologies
            </h1>
            <p className="mt-4 text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
              We&apos;re always glad to connect with talented engineers, GIS
              analysts, and operations specialists. Share your details with us —
              whenever there is a matching requirement, our team will reach out
              to you via email or phone call.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Details + Candidate Application Form */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left: Hiring Contact Details */}
            <Reveal direction="left" className="lg:col-span-5">
              <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
                Hiring &amp; Talent Pool
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-4xl">
                Connect with our hiring team
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Send your resume or profile details directly to{" "}
                <a
                  href="mailto:info@gaintpro.in?subject=Career%20Application%20-%20Gaintpro%20Software%20Technologies"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  info@gaintpro.in
                </a>{" "}
                or submit your details using the form. If we have an opening
                that matches your skills, we will follow up with a call or
                email.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B132B]">
                      Careers Email (Send Resume)
                    </p>
                    <a
                      href="mailto:info@gaintpro.in?subject=Career%20Application%20-%20Gaintpro%20Software%20Technologies"
                      className="mt-0.5 inline-block text-sm font-semibold text-blue-600 transition-colors hover:underline"
                    >
                      info@gaintpro.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B132B]">
                      Phone / HR Desk
                    </p>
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
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B132B]">
                      Office Location
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Serilingampally (Hafeezpet), Hyderabad, Telangana, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B132B]">
                      Working Hours
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Monday – Saturday, 9:30 AM – 6:30 PM IST
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B132B]">
                      Direct Mail Option
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Prefer attaching a PDF resume? Email it directly to{" "}
                      <a
                        href="mailto:info@gaintpro.in?subject=Resume%20Submission%20-%20Gaintpro"
                        className="font-medium text-blue-600 hover:underline"
                      >
                        info@gaintpro.in
                      </a>{" "}
                      with your role and phone number.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right: Candidate Details Form */}
            <Reveal direction="right" className="lg:col-span-7">
              <div className="rounded-3xl border border-slate-200 bg-[#F7F9FC] p-6 shadow-xs sm:p-10">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h3 className="mt-4 font-heading text-2xl font-bold text-[#0B132B]">
                      Profile Sent to info@gaintpro.in
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                      Thank you, <span className="font-semibold">{name}</span>.
                      Your details have been forwarded to our team. If there is
                      a matching requirement, we will reach out to you via email
                      or phone call.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setName("");
                        setEmail("");
                        setPhone("");
                        setExperience("");
                        setPortfolioUrl("");
                        setMessage("");
                      }}
                      className="mt-6 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B132B] transition-colors hover:bg-slate-50"
                    >
                      Submit Another Profile
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-[#0B132B]">
                        Share Your Details
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Your application goes directly to{" "}
                        <span className="font-medium text-[#0B132B]">
                          info@gaintpro.in
                        </span>
                        .
                      </p>
                    </div>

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
                          placeholder="e.g. Ananya Sharma"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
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
                          Years of Experience
                        </label>
                        <input
                          type="text"
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                          placeholder="e.g. Fresher / 2 Years"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Preferred Role / Department
                        </label>
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        >
                          <option>Software Development &amp; Engineering</option>
                          <option>Web &amp; Mobile App Development</option>
                          <option>Cloud &amp; DevOps</option>
                          <option>ArcGIS &amp; Geospatial Mapping</option>
                          <option>Voice Process &amp; Customer Support</option>
                          <option>QA Testing &amp; Operations</option>
                          <option>Internship / Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Resume / LinkedIn / Portfolio Link
                        </label>
                        <input
                          type="text"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="Google Drive / LinkedIn URL"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0B132B] outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Key Skills &amp; Message *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us about your skills, qualifications, and the role you are looking for..."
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending Details...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Send Details to info@gaintpro.in
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What Happens Next */}
      <section className="border-t border-slate-200/80 bg-[#F7F9FC] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-heading text-xl font-extrabold text-[#0B132B] sm:text-2xl">
              What happens after you share your details?
            </h2>
          </Reveal>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                step: "Step 01",
                title: "Sent to Our Team",
                desc: "Your details are delivered directly to info@gaintpro.in for review by our hiring desk.",
              },
              {
                step: "Step 02",
                title: "Requirement Matching",
                desc: "We keep your profile in our active talent pool and match it against current and upcoming openings.",
              },
              {
                step: "Step 03",
                title: "Follow-Up Call or Email",
                desc: "Whenever a suitable requirement is available, our company team will follow up with you via email or phone call.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 100}>
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
                  <span className="font-mono text-xs font-bold text-blue-600">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-heading text-base font-bold text-[#0B132B]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
