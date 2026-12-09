import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer, ConsultModal } from "@/components/ContactAndFooter";
import { PageLoader } from "@/components/PageLoader";
import { HomePage } from "@/pages/HomePage";
import { ServicesPage } from "@/pages/ServicesPage";
import { SolutionsPage } from "@/pages/SolutionsPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { AboutPage } from "@/pages/AboutPage";
import { ContactPage } from "@/pages/ContactPage";
import { CareersPage } from "@/pages/CareersPage";

export const ROUTE_META: Record<string, { title: string; description: string }> = {
  "/": {
    title: "GaintPro Software Technologies | IT & Business Solutions",
    description:
      "GaintPro delivers custom software development, ERP solutions, web applications, GIS mapping and customer support services for growing businesses.",
  },
  "/services": {
    title: "Services | Gaintpro Software Technologies",
    description:
      "Explore custom software & ERP, web & mobile apps, Cloud & DevOps, ArcGIS mapping, voice operations, and our in-house HRM Portal & SnapBus platforms.",
  },
  "/solutions": {
    title: "Solutions & Tech | Gaintpro Software Technologies",
    description:
      "Industry-ready software, HRM Portal, ArcGIS geospatial workflows, and proven engineering platforms built for modern enterprises and growing teams.",
  },
  "/projects": {
    title: "Projects & Case Studies | Gaintpro Technologies",
    description:
      "Explore measurable outcomes across custom ERP systems, ArcGIS utility mapping, healthcare portals, cloud migration, and dedicated voice operations.",
  },
  "/about": {
    title: "About Us | Gaintpro Software Technologies",
    description:
      "Learn about Gaintpro Software Technologies Private Limited (CIN: U62099TS2026PTC212265), a software and operations partner based in Hyderabad.",
  },
  "/contact": {
    title: "Contact Us | Gaintpro Software Technologies",
    description:
      "Contact Gaintpro Software Technologies in Hyderabad at info@gaintpro.in or +91-7842244867 for custom software, GIS mapping, or product demos.",
  },
  "/careers": {
    title: "Careers | Gaintpro Software Technologies",
    description:
      "Explore careers at Gaintpro Software Technologies in Hyderabad. Send your resume or details to info@gaintpro.in for software, ArcGIS, and voice operations roles.",
  },
};

function normalizeRoutePath(pathname: string): string {
  if (pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const normalized = normalizeRoutePath(pathname);
    const meta = ROUTE_META[normalized] ?? ROUTE_META["/"];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute("content", meta.description);
    const canonicalUrl = `https://www.gaintprosoftwaretechnologies.com${normalized === "/" ? "/" : normalized}`;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute("href", canonicalUrl);
    }
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.setAttribute("content", canonicalUrl);
    }
  }, [pathname]);
  return null;
}

export function AppShell() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalService, setModalService] = useState<string | undefined>(undefined);

  function openConsult(service?: string) {
    setModalService(service);
    setModalOpen(true);
  }

  return (
    <>
      <PageLoader />
      <RouteEffects />
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar onOpenConsult={() => openConsult()} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage onOpenConsult={openConsult} />} />
            <Route
              path="/services"
              element={<ServicesPage onOpenConsult={openConsult} />}
            />
            <Route
              path="/solutions"
              element={<SolutionsPage onOpenConsult={() => openConsult()} />}
            />
            <Route
              path="/projects"
              element={<ProjectsPage onOpenConsult={openConsult} />}
            />
            <Route
              path="/about"
              element={<AboutPage onOpenConsult={() => openConsult()} />}
            />
            <Route
              path="/contact"
              element={<ContactPage preselectedService={modalService} />}
            />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="*" element={<HomePage onOpenConsult={openConsult} />} />
          </Routes>
        </main>
        <Footer onOpenConsult={() => openConsult()} />
        <ConsultModal
          open={modalOpen}
          initialService={modalService}
          onClose={() => setModalOpen(false)}
        />
      </div>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
