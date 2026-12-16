import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import gaintproLogo from "../assets/gaintpro-logo.png";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Solutions", to: "/solutions" },
  { label: "Projects", to: "/projects" },
  { label: "About", to: "/about" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6 lg:px-8 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-7xl rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-2.5 shadow-lg shadow-blue-950/5 backdrop-blur-xl sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center group shrink-0">
            <img
              src={gaintproLogo}
              alt="Gaintpro Software Technologies"
              className="h-11 w-auto object-contain sm:h-12 transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Floating Pill Nav */}
          <nav className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-slate-100/80 p-1 font-heading md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-[14px] font-semibold tracking-tight transition-all ${
                    isActive
                      ? "bg-white text-blue-600 shadow-xs"
                      : "text-slate-600 hover:text-[#0B132B]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center font-heading md:flex">
            <NavLink
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-[14px] font-semibold tracking-tight text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md active:scale-[0.99]"
            >
              Contact Us <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100 md:hidden cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-2.5 border-t border-slate-200/70 pb-2 pt-3 md:hidden">
            <div className="flex flex-col space-y-1.5">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2 text-base font-medium ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2">
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Contact Us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
