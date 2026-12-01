export interface ServiceItem {
  id: string;
  division: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  deliverables: string[];
  outcomeMetric: string;
  outcomeLabel: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  previewTitle: string;
  previewRows: { name: string; status: string; metric: string }[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: "custom-software",
    division: "Enterprise Software",
    label: "Custom Software & ERP",
    badge: "Enterprise Core",
    title: "Tailored ERP, CRM & Enterprise Portals Built Around Your Workflows",
    description:
      "Replace disconnected spreadsheets and rigid off-the-shelf tools with unified, role-based enterprise software designed specifically for your operations.",
    deliverables: [
      "Custom ERP, CRM & inventory management platforms",
      "Role-based admin portals, GST billing & automated reporting",
      "Legacy system modernization & third-party API integrations",
      "Long-term SLA support, security patches & scaling",
    ],
    outcomeMetric: "40%",
    outcomeLabel: "faster operational workflows on average",
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
    accentBorder: "border-blue-200",
    previewTitle: "Gaintpro Enterprise Suite",
    previewRows: [
      { name: "Order & Inventory ERP", status: "Active", metric: "14,280 records synced" },
      { name: "Client Billing & Invoicing", status: "Automated", metric: "99.98% accuracy" },
      { name: "Role & Access Control", status: "Enforced", metric: "SSO + Audit Logs" },
    ],
  },
  {
    id: "web-mobile",
    division: "Product Engineering",
    label: "Web & Mobile Apps",
    badge: "Product Engineering",
    title: "Fast, Responsive Web Platforms & Cross-Platform Mobile Apps",
    description:
      "From customer-facing SaaS products to internal field-ops mobile apps, we engineer clean interfaces backed by resilient APIs.",
    deliverables: [
      "High-speed React & Next.js web applications",
      "iOS & Android cross-platform mobile apps (React Native / Flutter)",
      "UX/UI architecture focused on clarity and conversion",
      "SEO-ready performance and mobile responsiveness",
    ],
    outcomeMetric: "<1.2s",
    outcomeLabel: "target page load for modern web builds",
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
    accentBorder: "border-sky-200",
    previewTitle: "Product Release Pipeline",
    previewRows: [
      { name: "Customer Web Portal", status: "Production", metric: "98 Lighthouse score" },
      { name: "Field Ops Mobile App", status: "iOS & Android", metric: "Offline-first sync" },
      { name: "API & Database Layer", status: "Healthy", metric: "High-speed queries" },
    ],
  },
  {
    id: "cloud-devops",
    division: "Cloud & Infrastructure",
    label: "Cloud & DevOps",
    badge: "Cloud & Reliability",
    title: "Scalable Cloud Migration, CI/CD Pipelines & Managed Infrastructure",
    description:
      "Deploy and scale applications reliably on AWS or Microsoft Azure with automated pipelines, security hardening, and proactive monitoring.",
    deliverables: [
      "AWS & Microsoft Azure cloud setup, migration & cost optimization",
      "Docker & Kubernetes containerization with automated CI/CD",
      "Automated backups, disaster recovery & uptime monitoring",
      "SSL, access control & infrastructure security best practices",
    ],
    outcomeMetric: "99.95%",
    outcomeLabel: "high-availability architecture target",
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
    accentBorder: "border-blue-200",
    previewTitle: "Cloud & Release Pipeline",
    previewRows: [
      { name: "AWS / Azure Environment", status: "Healthy", metric: "Multi-AZ redundancy" },
      { name: "CI/CD Auto-Deploy", status: "Passing", metric: "Zero-downtime releases" },
      { name: "Encrypted Backups", status: "Verified", metric: "Automated daily snapshots" },
    ],
  },
  {
    id: "arcgis-mapping",
    division: "Geospatial & GIS",
    label: "ArcGIS Mapping",
    badge: "Geospatial & GIS",
    title: "Precision ArcGIS Mapping, Digitization & Spatial Data Engineering",
    description:
      "Accurate geospatial digitization, parcel and utility mapping, attribute validation, and enterprise geodatabase management delivered at scale.",
    deliverables: [
      "Land parcel, telecom, utility & infrastructure digitization in ArcGIS",
      "CAD-to-GIS conversion, georeferencing & topology validation",
      "Spatial database (GDB / PostGIS) cleanup & attribute QA/QC",
      "High-volume mapping delivery with multi-stage quality audits",
    ],
    outcomeMetric: "99.5%",
    outcomeLabel: "spatial & attribute accuracy benchmark",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-700",
    accentBorder: "border-indigo-200",
    previewTitle: "ArcGIS Mapping Workflow",
    previewRows: [
      { name: "Parcel & Utility Digitization", status: "Verified", metric: "Topology 100% clean" },
      { name: "Geodatabase Attribution", status: "Synced", metric: "Multi-layer QA passed" },
      { name: "Shapefile / GDB Delivery", status: "Ready", metric: "ArcGIS Pro & Enterprise" },
    ],
  },
  {
    id: "voice-process",
    division: "Customer Operations",
    label: "Voice Process & BPO",
    badge: "Customer Operations",
    title: "Dedicated Inbound & Outbound Voice Process & Support Teams",
    description:
      "Trained voice-process specialists handling customer support, lead qualification, verification calls, and retention with transparent daily reporting.",
    deliverables: [
      "Inbound customer care, query resolution & ticket escalation",
      "Outbound tele-calling, lead qualification & onboarding follow-ups",
      "CRM call logging, QA call monitoring & CSAT tracking",
      "Structured daily MIS reports & shift-based SLA coverage",
    ],
    outcomeMetric: "94%+",
    outcomeLabel: "first-call resolution & QA adherence",
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
    accentBorder: "border-blue-200",
    previewTitle: "Voice Operations Desk",
    previewRows: [
      { name: "Inbound Support Queue", status: "Active", metric: "Avg wait < 18 sec" },
      { name: "Outbound Verification", status: "In Progress", metric: "Daily CRM sync" },
      { name: "QA & Call Audits", status: "Monitored", metric: "94.6% quality score" },
    ],
  },
  {
    id: "consulting-staffing",
    division: "Advisory & Talent",
    label: "Consulting & Staffing",
    badge: "Talent & Advisory",
    title: "Technical Consulting, IT Staffing & Career Readiness Programs",
    description:
      "Scale your teams with pre-vetted software and operational professionals, or engage our advisors for systems auditing and technology roadmapping.",
    deliverables: [
      "Technical screening & curated IT placement services",
      "Dedicated remote & hybrid team augmentation",
      "Architecture audits, digital transformation & cost roadmaps",
      "Practical interview training & project readiness programs",
    ],
    outcomeMetric: "Pre-Vetted",
    outcomeLabel: "candidates screened on real-world tasks",
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
    accentBorder: "border-sky-200",
    previewTitle: "Talent & Advisory Pipeline",
    previewRows: [
      { name: "Full-Stack & QA Engineers", status: "Available", metric: "React / Node / Java" },
      { name: "GIS & Voice Specialists", status: "Screened", metric: "Domain-tested talent" },
      { name: "Systems Architecture Audit", status: "Scheduled", metric: "Phased ROI roadmap" },
    ],
  },
];

export const INDUSTRIES = [
  {
    title: "Utilities, Telecom & Infrastructure",
    description: "Fiber route planning, asset digitization, parcel mapping, and field survey data validation in ArcGIS.",
    tag: "Utilities & GIS",
  },
  {
    title: "Healthcare & Diagnostics",
    description: "Patient booking portals, lab report workflows, appointment reminders, and inbound patient helpdesks.",
    tag: "Healthcare",
  },
  {
    title: "Retail, Wholesale & E-Commerce",
    description: "Multi-warehouse inventory ERPs, GST billing, order tracking portals, and customer care voice desks.",
    tag: "Commerce",
  },
  {
    title: "Corporate HR & Workforce Management",
    description: "Centralized employee onboarding, attendance & shift tracking, automated payroll, and self-service HRM portals.",
    tag: "HRM Portal",
  },
  {
    title: "Logistics & Supply Chain",
    description: "Fleet & dispatch dashboards, vendor portals, route mapping, and real-time shipment support.",
    tag: "Logistics",
  },
  {
    title: "SaaS & High-Growth Startups",
    description: "MVP-to-scale web/mobile product engineering, cloud setup, and dedicated technical staffing.",
    tag: "Startups",
  },
];

export const CASE_STUDIES = [
  {
    category: "Enterprise ERP",
    title: "Unified Multi-Branch Operations & Billing Platform",
    problem: "Disconnected Excel sheets across 6 regional offices caused billing delays and stock mismatches.",
    solution: "Built a centralized web ERP with role-based approvals, real-time inventory sync, and automated GST invoicing.",
    outcome: "Cut monthly reconciliation time by 65% and eliminated duplicate order entry.",
    tools: "React, Node.js, PostgreSQL",
  },
  {
    category: "ArcGIS Mapping",
    title: "Large-Scale Utility & Parcel Digitization Program",
    problem: "Legacy CAD drawings and field survey records lacked standardized spatial layers and topology checks.",
    solution: "Deployed a dedicated ArcGIS team to digitize, georeference, and run multi-stage QA/QC into clean Geodatabases.",
    outcome: "Delivered 99.5%+ spatial accuracy across thousands of mapped parcels ahead of schedule.",
    tools: "ArcGIS Pro, Geodatabase, Python",
  },
  {
    category: "Voice & Customer Support",
    title: "Dedicated Customer Support & Verification Voice Desk",
    problem: "High missed-call rates and inconsistent follow-ups led to delayed customer onboarding.",
    solution: "Established a structured inbound/outbound voice team with live CRM logging, call scripts, and daily QA audits.",
    outcome: "Improved first-call resolution above 94% and boosted onboarding turnaround by 2x.",
    tools: "Cloud Telephony, CRM, Daily MIS",
  },
  {
    category: "Web & Mobile Engineering",
    title: "Healthcare Clinic Portal & Appointment Companion",
    problem: "Patients waited on phone lines for slot availability and lab report collection.",
    solution: "Engineered a mobile-first booking portal with automated SMS/email alerts and secure report downloads.",
    outcome: "Reduced front-desk phone load by 52% within 45 days of launch.",
    tools: "React, TypeScript, REST APIs",
  },
  {
    category: "Cloud & Modernization",
    title: "Zero-Downtime Cloud Migration & Backup Automation",
    problem: "On-premise servers experienced frequent slowdowns during peak billing hours and lacked automated recovery.",
    solution: "Migrated workloads to AWS with load balancing, automated daily database snapshots, and CI/CD pipelines.",
    outcome: "Achieved 99.98% uptime and 3x faster report generation under peak load.",
    tools: "AWS, Docker, GitHub Actions",
  },
  {
    category: "Consulting & Staffing",
    title: "Rapid Engineering & Operations Team Augmentation",
    problem: "A growing B2B firm needed 12 vetted full-stack and QA professionals within a tight 3-week window.",
    solution: "Ran technical coding assessments and domain interviews to onboard pre-vetted engineers directly into their sprints.",
    outcome: "Filled all 12 roles in 18 days with 95% 6-month retention.",
    tools: "Technical Screening, Agile Onboarding",
  },
];

export const TECH_STACK = [
  {
    group: "Frontend & Mobile",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "React Native", "Flutter"],
  },
  {
    group: "Backend, Cloud & Data",
    items: ["Node.js", "Python", "Java / Spring Boot", ".NET Core", "AWS", "Azure", "PostgreSQL"],
  },
  {
    group: "GIS & Operations Platforms",
    items: ["ArcGIS Pro", "ArcGIS Enterprise", "QGIS", "PostGIS", "CRM & Cloud Telephony", "MIS Analytics"],
  },
];

export const ENGAGEMENT_MODELS = [
  {
    title: "One-Time Project",
    badge: "Fixed Budget & Timeline",
    description:
      "Best when you have a clear deliverable—like building a custom ERP, web/mobile app, or completing a batch of ArcGIS mapping.",
    points: [
      "Clear scope & milestone schedule",
      "Fixed price and delivery date",
      "100% source code & data handover",
    ],
  },
  {
    title: "Dedicated Monthly Team",
    badge: "Most Popular",
    description:
      "Hire pre-vetted developers, GIS analysts, or voice agents on a monthly basis who work exclusively on your tasks.",
    points: [
      "Full-time Hyderabad professionals",
      "Direct daily updates & team calls",
      "Scale team size up or down anytime",
    ],
  },
  {
    title: "Ongoing Support & Operations",
    badge: "Daily Managed Ops",
    description:
      "Let our team run your daily customer support desk, data quality checks, or software maintenance with guaranteed response times.",
    points: [
      "Daily MIS & quality reports",
      "Flexible shift coverage options",
      "Dedicated account manager",
    ],
  },
];

export const SERVICE_FAQS = [
  {
    q: "Do we get 100% ownership of our source code and project data?",
    a: "Yes. Every custom software build, database schema, cloud configuration, and ArcGIS deliverable is handed over with 100% client intellectual property ownership, clean Git history, and technical documentation.",
  },
  {
    q: "How do you enforce data security, confidentiality, and NDAs?",
    a: "We execute mutual NDAs before discovery begins and enforce role-based access control (RBAC), encrypted data transfers, isolated client environments, and strict audit logging across both software and operational teams.",
  },
  {
    q: "What quality assurance standards do you follow before delivery?",
    a: "Software projects go through peer code reviews, automated testing, and staging verification. ArcGIS projects undergo multi-stage topology and attribute QA/QC (99.5%+ accuracy), while voice operations are audited daily for QA and CSAT.",
  },
  {
    q: "Can we customize your in-house products (HRM Portal & SnapBus) for our brand?",
    a: "Yes. Both HRM Portal and SnapBus can be white-labeled, customized with your specific business rules, and deployed on your preferred cloud or dedicated server within weeks.",
  },
  {
    q: "How quickly can Gaintpro onboard a project or dedicated team?",
    a: "Software discovery and architecture kick off within 3–5 business days. Dedicated ArcGIS analysts or trained voice-process specialists can be onboarded into your workflow within 1–2 weeks.",
  },
  {
    q: "Do you offer formal SLAs and post-launch maintenance?",
    a: "Yes. We provide structured SLA agreements covering uptime monitoring, security patching, bug resolution, and continuous feature enhancements after go-live.",
  },
  {
    q: "Can we combine software development with operational support?",
    a: "Yes—many clients build their custom ERP/CRM portal with our engineering team and use our voice or GIS teams to run daily operations directly on top of it.",
  },
  {
    q: "How does your pricing work—are there any hidden costs?",
    a: "We offer transparent fixed-scope milestones, dedicated monthly team retainers, or managed SLA contracts. Every estimate clearly outlines deliverables, timelines, and support terms upfront.",
  },
];

export const INHOUSE_PRODUCTS = [
  {
    id: "hrm-portal",
    name: "HRM Portal",
    badge: "In-House Product • Ready to Deploy",
    tagline: "End-to-End Human Resource & Payroll Management System",
    description:
      "A ready-to-deploy enterprise HR platform built by Gaintpro to streamline employee lifecycle management, attendance, leave approvals, and monthly payroll.",
    highlights: [
      "Employee onboarding, digital profiles & document vault",
      "Attendance, shift scheduling & leave approval workflows",
      "Automated payroll calculation, payslips & statutory reports",
      "Role-based admin, manager & employee self-service dashboards",
    ],
    idealFor: "Growing businesses, corporate offices & multi-branch teams",
  },
  {
    id: "snapbus",
    name: "SnapBus",
    badge: "In-House Product • Ready to Deploy",
    tagline: "Smart Bus Ticketing, Route & Fleet Operations Platform",
    description:
      "A complete passenger booking and bus operator management system designed for fast seat reservations, route scheduling, and daily revenue tracking.",
    highlights: [
      "Interactive seat layout & instant online ticket booking",
      "Operator dashboard for routes, schedules & fare rules",
      "Agent/counter booking support & digital e-ticket generation",
      "Daily collection, occupancy & trip settlement reports",
    ],
    idealFor: "Bus operators, travel agencies & regional transport fleets",
  },
];
