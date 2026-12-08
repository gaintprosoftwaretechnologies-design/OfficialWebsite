import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, "dist");
const ssrDir = path.resolve(rootDir, "dist-ssr");
const templatePath = path.resolve(distDir, "index.html");

const template = fs.readFileSync(templatePath, "utf-8");
const ssrEntryUrl = pathToFileURL(path.resolve(ssrDir, "entry-server.js")).href;
const { render, ROUTE_META } = await import(ssrEntryUrl);

function escapeAttr(val) {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(val) {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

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

for (const [route, meta] of Object.entries(ROUTE_META)) {
  const appHtml = render(route);
  const canonicalUrl = `https://www.gaintpro.com${route === "/" ? "/" : route}`;

  let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(meta.title)}</title>`
  );
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );

  if (route === "/services") {
    html = html.replace(
      /<\/head>/,
      `  <script type="application/ld+json">${JSON.stringify(SERVICES_FAQ_SCHEMA)}</script>\n  </head>`
    );
  }

  const outFile =
    route === "/"
      ? path.resolve(distDir, "index.html")
      : path.resolve(distDir, `${route.slice(1)}.html`);

  fs.writeFileSync(outFile, html, "utf-8");
  console.log(`Prerendered ${route} -> ${path.relative(rootDir, outFile)}`);
}

fs.rmSync(ssrDir, { recursive: true, force: true });
