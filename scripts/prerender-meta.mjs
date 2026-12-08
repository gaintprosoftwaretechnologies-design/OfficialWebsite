import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");
const BASE_HTML_PATH = path.join(DIST_DIR, "index.html");

const ROUTES = [
  {
    route: "/",
    title: "Gaintpro Software Technologies | Software &amp; GIS Solutions",
    description:
      "Gaintpro Software Technologies delivers custom ERP/CRM software, web apps, ArcGIS mapping, voice operations, HRM Portal, and SnapBus from Hyderabad.",
    canonical: "https://www.gaintpro.com/",
    h1: "Reliable Software &amp; Business Solutions Built for Scale.",
    summary:
      "Gaintpro Software Technologies helps growing enterprises streamline operations with custom software engineering, precision ArcGIS mapping, and dedicated customer support teams.",
  },
  {
    route: "/services",
    title: "Services | Gaintpro Software Technologies",
    description:
      "Explore custom software &amp; ERP, web &amp; mobile apps, Cloud &amp; DevOps, ArcGIS mapping, voice operations, and our in-house HRM Portal &amp; SnapBus platforms.",
    canonical: "https://www.gaintpro.com/services",
    h1: "Software, Geospatial &amp; Operational Services",
    summary:
      "Explore our full-service delivery capabilities—from custom ERP and web applications to Cloud, ArcGIS mapping, voice operations, HRM Portal, and SnapBus.",
  },
  {
    route: "/solutions",
    title: "Solutions &amp; Tech | Gaintpro Software Technologies",
    description:
      "Industry-ready software, HRM Portal, ArcGIS geospatial workflows, and proven engineering platforms built for modern enterprises and growing teams.",
    canonical: "https://www.gaintpro.com/solutions",
    h1: "Industry-Focused Solutions &amp; Technology Ecosystem",
    summary:
      "We combine modern engineering frameworks, enterprise GIS tools, and structured operational workflows to solve real industry bottlenecks.",
  },
  {
    route: "/projects",
    title: "Projects &amp; Case Studies | Gaintpro Technologies",
    description:
      "Explore measurable outcomes across custom ERP systems, ArcGIS utility mapping, healthcare portals, cloud migration, and dedicated voice operations.",
    canonical: "https://www.gaintpro.com/projects",
    h1: "Measurable Impact Across Every Engagement",
    summary:
      "See how our teams solve operational bottlenecks across enterprise software, cloud modernization, ArcGIS mapping, and customer operations.",
  },
  {
    route: "/about",
    title: "About Us | Gaintpro Software Technologies",
    description:
      "Learn about Gaintpro Software Technologies Private Limited (CIN: U62099TS2026PTC212265), a software and operations partner based in Hyderabad.",
    canonical: "https://www.gaintpro.com/about",
    h1: "Technology &amp; Operations Built Around Client Outcomes",
    summary:
      "Gaintpro Software Technologies Private Limited is a Hyderabad-based technology and managed operations company delivering software, GIS, and support.",
  },
  {
    route: "/contact",
    title: "Contact Us | Gaintpro Software Technologies",
    description:
      "Contact Gaintpro Software Technologies in Hyderabad at info@gaintpro.in or +91-7842244867 for custom software, GIS mapping, or product demos.",
    canonical: "https://www.gaintpro.com/contact",
    h1: "Let&#39;s Discuss Your Next Project",
    summary:
      "Reach out to our Hyderabad team at info@gaintpro.in or +91-7842244867 for custom software, HRM Portal, SnapBus, ArcGIS mapping, or voice operations.",
  },
  {
    route: "/careers",
    title: "Careers | Gaintpro Software Technologies",
    description:
      "Explore careers at Gaintpro Software Technologies in Hyderabad. Send your resume or details to info@gaintpro.in for software, ArcGIS, and voice operations roles.",
    canonical: "https://www.gaintpro.com/careers",
    h1: "Build Your Career With Gaintpro Software Technologies",
    summary:
      "Share your resume or profile details with info@gaintpro.in. Whenever a matching requirement opens up, our hiring team will follow up via email or phone call.",
  },
];

const SERVICES_FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Do we get 100% ownership of our source code and project data?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Every custom software build, database schema, cloud configuration, and ArcGIS deliverable is handed over with 100% client intellectual property ownership, clean Git history, and technical documentation.",
      },
    },
    {
      "@type": "Question",
      name: "How do you enforce data security, confidentiality, and NDAs?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We execute mutual NDAs before discovery begins and enforce role-based access control (RBAC), encrypted data transfers, isolated client environments, and strict audit logging across both software and operational teams.",
      },
    },
    {
      "@type": "Question",
      name: "What quality assurance standards do you follow before delivery?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Software projects go through peer code reviews, automated testing, and staging verification. ArcGIS projects undergo multi-stage topology and attribute QA/QC (99.5%+ accuracy), while voice operations are audited daily for QA and CSAT.",
      },
    },
    {
      "@type": "Question",
      name: "Can we customize your in-house products (HRM Portal & SnapBus) for our brand?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Both HRM Portal and SnapBus can be white-labeled, customized with your specific business rules, and deployed on your preferred cloud or dedicated server within weeks.",
      },
    },
    {
      "@type": "Question",
      name: "How quickly can Gaintpro onboard a project or dedicated team?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Software discovery and architecture kick off within 3-5 business days. Dedicated ArcGIS analysts or trained voice-process specialists can be onboarded into your workflow within 1-2 weeks.",
      },
    },
    {
      "@type": "Question",
      name: "Do you offer formal SLAs and post-launch maintenance?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. We provide structured SLA agreements covering uptime monitoring, security patching, bug resolution, and continuous feature enhancements after go-live.",
      },
    },
  ],
};

const baseHtml = fs.readFileSync(BASE_HTML_PATH, "utf8");

for (const item of ROUTES) {
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${item.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${item.description}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
      `<link rel="canonical" href="${item.canonical}" />`
    )
    .replace(
      /<div id="root"><\/div>/,
      `<div id="root"><main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><h1>${item.h1}</h1><p>${item.summary}</p></main></div>`
    );

  if (item.route === "/services") {
    html = html.replace(
      /<\/head>/,
      `  <script type="application/ld+json">${JSON.stringify(SERVICES_FAQ_SCHEMA)}</script>\n  </head>`
    );
  }

  if (item.route === "/") {
    fs.writeFileSync(BASE_HTML_PATH, html, "utf8");
  } else {
    const subDir = path.join(DIST_DIR, item.route.slice(1));
    fs.mkdirSync(subDir, { recursive: true });
    fs.writeFileSync(path.join(subDir, "index.html"), html, "utf8");
  }
}

console.log(`Prerendered SEO HTML for ${ROUTES.length} routes.`);
