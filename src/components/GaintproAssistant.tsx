import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  ArrowRight,
  Bot,
  Briefcase,
  Layers,
  MapPin,
  Phone,
} from "lucide-react";

type ChatMessage = {
  sender: "bot" | "user";
  text: string;
  link?: { label: string; to: string };
};

const QUICK_PROMPTS = [
  { label: "Services", query: "What services do you offer?", icon: Layers },
  { label: "HRM & SnapBus", query: "Tell me about HRM Portal & SnapBus", icon: Sparkles },
  { label: "ArcGIS Mapping", query: "How do you handle ArcGIS mapping?", icon: MapPin },
  { label: "Careers", query: "Careers & hiring", icon: Briefcase },
  { label: "Contact", query: "Contact details", icon: Phone },
];

function getReply(input: string): Omit<ChatMessage, "sender"> {
  const q = input.toLowerCase();

  if (q.includes("hrm") || q.includes("snapbus") || q.includes("product")) {
    return {
      text: "We offer two ready-to-deploy, white-label platforms: HRM Portal (attendance, shifts, onboarding & automated payroll) and SnapBus (bus ticketing, route scheduling & live seat reservation). Both can be customized for your brand.",
      link: { label: "Explore Products on Services", to: "/services" },
    };
  }
  if (q.includes("gis") || q.includes("arcgis") || q.includes("map")) {
    return {
      text: "Our ArcGIS team handles land-parcel, utility, and telecom digitization in ArcGIS Pro & Enterprise, CAD-to-GIS conversion, and multi-stage topology QA/QC with 99.5%+ spatial accuracy.",
      link: { label: "View Solutions & Stack", to: "/solutions" },
    };
  }
  if (q.includes("career") || q.includes("job") || q.includes("hir") || q.includes("resume")) {
    return {
      text: "You can share your profile or resume on our Careers page or email info@gaintpro.in. Whenever a matching requirement opens up, our team will follow up via email or phone call.",
      link: { label: "Go to Careers Page", to: "/careers" },
    };
  }
  if (q.includes("contact") || q.includes("phone") || q.includes("email") || q.includes("location") || q.includes("address")) {
    return {
      text: "Reach our Hyderabad team (Serilingampally, Hafeezpet) at info@gaintpro.in or +91-7842244867 (Mon–Sat, 9:30 AM – 6:30 PM IST).",
      link: { label: "Open Contact Us", to: "/contact" },
    };
  }
  if (q.includes("service") || q.includes("erp") || q.includes("web") || q.includes("cloud") || q.includes("voice") || q.includes("bpo")) {
    return {
      text: "GaintPro delivers Custom Software & ERP, Web & Mobile Apps, Cloud & DevOps (AWS/Azure), ArcGIS Mapping, Dedicated Voice Process & BPO, and IT Consulting & Staffing — all with mutual NDAs and 100% client IP ownership.",
      link: { label: "View All Services", to: "/services" },
    };
  }

  return {
    text: "Thanks for reaching out! Tell us about your software, ArcGIS, or operations requirement on our Contact Us page (or email info@gaintpro.in / call +91-7842244867), and our team will respond within 1 business day.",
    link: { label: "Send an Enquiry", to: "/contact" },
  };
}

export function GaintproAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "bot",
      text: "Hi! Welcome to GaintPro Software Technologies. How can I help you today?",
    },
  ]);

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = getReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: trimmed },
      { sender: "bot", ...reply },
    ]);
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="animate-scale-in mb-3.5 flex w-[calc(100vw-2.5rem)] max-w-[380px] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(11,19,43,0.3)]">
          {/* Gradient Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0B132B] via-[#13224D] to-blue-700 px-5 py-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
                  <Sparkles className="h-5 w-5 text-blue-200" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B132B] bg-emerald-400" />
                </div>
                <div>
                  <p className="font-heading text-[15px] font-bold leading-tight">
                    GaintPro Assistant
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-blue-100/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Online &bull; Instant answers
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="max-h-72 space-y-3.5 overflow-y-auto bg-gradient-to-b from-[#F7F9FC] to-white p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-end gap-2 ${
                  m.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.sender === "bot" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`flex max-w-[82%] flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      m.sender === "user"
                        ? "rounded-2xl rounded-br-sm bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-xs"
                        : "rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white text-slate-700 shadow-2xs"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.link && (
                    <Link
                      to={m.link.to}
                      onClick={() => setOpen(false)}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                    >
                      {m.link.label} <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Wrapped Quick Prompts (No Ugly Scrollbar) */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-4 py-2.5">
            {QUICK_PROMPTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => ask(item.query)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F7F9FC] px-3 py-1 text-[11px] font-semibold text-slate-700 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                >
                  <Icon className="h-3 w-3 text-blue-600" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-100 bg-white px-3.5 pb-3.5 pt-2.5"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-1.5 pl-3.5 transition-all focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/15">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 bg-transparent text-[13px] text-[#0B132B] outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs transition-all hover:bg-blue-700 active:scale-95 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close GaintPro Assistant" : "Open GaintPro Assistant"}
        className="ml-auto flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0B132B] to-blue-700 px-5 text-sm font-semibold text-white shadow-xl shadow-blue-950/25 ring-1 ring-white/15 transition-all hover:-translate-y-0.5 hover:shadow-2xl cursor-pointer"
      >
        {open ? (
          <>
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close</span>
          </>
        ) : (
          <>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Ask GaintPro</span>
          </>
        )}
      </button>
    </div>
  );
}
