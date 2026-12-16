import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, X, Send, Sparkles, ArrowRight } from "lucide-react";

type ChatMessage = {
  sender: "bot" | "user";
  text: string;
  link?: { label: string; to: string };
};

const QUICK_PROMPTS = [
  "What services do you offer?",
  "Tell me about HRM Portal & SnapBus",
  "How do you handle ArcGIS mapping?",
  "Careers & hiring",
  "Contact details",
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
      text: "Hi! I'm the GaintPro Assistant. Ask me about our services, HRM Portal, SnapBus, ArcGIS mapping, or Careers.",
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
        <div className="mb-3 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0B132B] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-heading text-sm font-bold leading-tight">
                  GaintPro Assistant
                </p>
                <p className="text-[11px] text-slate-300">
                  Instant answers &amp; guidance
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="max-h-72 space-y-3 overflow-y-auto bg-[#F7F9FC] p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                    m.sender === "user"
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {m.text}
                </div>
                {m.link && (
                  <Link
                    to={m.link.to}
                    onClick={() => setOpen(false)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    {m.link.label} <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Quick Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200/80 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => ask(q)}
                className="shrink-0 rounded-full border border-slate-200 bg-[#F7F9FC] px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, products, careers..."
              className="flex-1 bg-transparent text-xs text-[#0B132B] outline-none placeholder:text-slate-400 sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open GaintPro Assistant"
        className="ml-auto flex h-12 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition-all hover:bg-blue-700 hover:shadow-xl cursor-pointer"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="hidden sm:inline">Ask GaintPro</span>
      </button>
    </div>
  );
}
