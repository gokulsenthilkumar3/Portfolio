/**
 * 🎯 CENTRALIZED PORTFOLIO CONFIG
 *
 * Curated baseline for portfolio content.
 * The public page uses this curated content as its source of truth. External
 * profile data can be reviewed separately by an administrator before publishing.
 *
 * careerStart: Set this to the start date of your FIRST professional role.
 * This is used by /api/stats to calculate "Years Experience" dynamically —
 * the same value your LinkedIn profile shows for total experience.
 */

import { blogDrafts } from './blog-drafts'

export const portfolioConfig = {
  // ─── PERSONAL INFO ──────────────────────────────────────────────────────────
  personal: {
    name: "Gokul Senthilkumar",
    title: "Software Development Engineer in Test",
    heroHeading: "I test the seams. <em>Then I build.</em>",
    aboutManifesto: "My day job is finding the places software breaks. My side projects are where I try to make those places harder to miss.",
    tagline: "SDET at CloudAssert: test automation, load testing and CI quality gates. Outside work I build full-stack products. In January 2027 I start a study plan in Python backend and applied AI.",
    bio: "I started in frontend development and moved into quality engineering. At CloudAssert I work on test automation, performance checks, and release confidence. Outside work, I build and document products that stretch from business operations to developer tooling. Some are working applications; others are honest prototypes or research. I want the distinction to be clear.",
    email: "gokulsenthilkumar3@gmail.com",
    emailZoho: "gokulsenthilkumar3@zohomail.in",
    location: "Sivanmalai, Tamil Nadu, India",
    availability: "busy" as "available" | "busy" | "open-to-offers",
    avatar: "/profile-portrait.png",
    resume: "/Gokul_S_Resume.pdf",
    github: "https://github.com/gokulsenthilkumar3",
    linkedin: "https://www.linkedin.com/in/gokulsenthilkumar3/",
    twitter: "https://x.com/GokulKangeyanS",
    website: "https://portfolio-ten-plum-98.vercel.app",
    /**
     * careerStart: First day of your first professional role.
     * Used by /api/stats → "Years Experience" stat.
     * Update this if you change jobs or want to adjust the start date.
     * Format: YYYY-MM-DD
     */
    careerStart: "2023-06-01",
  },

  // ─── ABOUT SECTION ──────────────────────────────────────────────────────────
  about: {
    title: "How I work",
    subtitle: "Quality engineering and product building are part of the same practice.",
    projectsHeading: "Selected work.",
    projectsIntro: "The three projects I would walk you through first, with what works today and what does not yet. Their code is private; ask and I will show you.",
    skillsHeading: "What I work with.",
    skillsIntro: "Sorted by where I use it, not by self-rated percentages.",
    featuredTitle: "Quality Engineering",
    featuredDesc: "Automated testing, load testing, CI/CD quality gates",
    featuredLong: "At CloudAssert I design automated test frameworks, run performance tests with K6, and integrate quality gates into Azure DevOps pipelines — making sure software ships without surprises.",
    secondaryTitle: "Full-Stack Dev",
    secondarySkills: ["React", "Next.js", "PERN", "Node.js"],
    contactHeading: "Keep the conversation going.",
    contactDesc: "I'm focused on my current work, not looking for a new role. If a project here sparked a question or an idea, you're welcome to write.",
  },

  // ─── THEME & APPEARANCE ─────────────────────────────────────────────────────
  theme: {
    defaultTheme: "dark" as "dark" | "light" | "neon" | "pastel" | "cyberpunk",
    enableCustomizationPanel: false,
    enableThemeSelector: false,
    enableProgressBar: false,
    enableSectionIndicators: false,
    enableScrollToTop: true
  },

  // ─── PRIMARY NAVIGATION ───────────────────────────────────────────────────
  // Keep the visible navigation aligned with the sections rendered on the home page.
  navigation: [
    { label: "About", id: "about" },
    { label: "Work", id: "projects" },
    { label: "Skills", id: "skills" },
    { label: "Contact", id: "contact" },
  ],

  // ─── STATS (static fallbacks — live values come from /api/stats) ────────────
  //
  // These values are dynamically calculated or synced from the config.
  get stats() {
    return [
      { 
        label: "Years Experience", 
        value: Math.max(1, new Date().getFullYear() - new Date(this.personal.careerStart).getFullYear()), 
        suffix: "",
        duration: 2000 
      },
      { 
        label: "Projects Built",   
        value: this.projects.filter((project) => project.kind !== 'research').length,
        suffix: "",
        duration: 2200 
      },
      { 
        label: "GitHub Repos",
        value: 7, // Public GitHub profile count verified on 2026-12-27; /api/stats refreshes it.
        suffix: "",
        duration: 2400 
      },
      { 
        label: "Quality Practices",
        value: 3,
        suffix: "+", 
        duration: 2600 
      },
    ];
  },

  // ─── SEO ────────────────────────────────────────────────────────────────────
  seo: {
    title: "Gokul Senthilkumar | SDET & Full-Stack Developer",
    description: "Portfolio of Gokul Senthilkumar — Software Development Engineer in Test and Full-Stack Developer.",
    keywords: ["SDET", "QA", "Automation", "Full Stack", "React", "Next.js", "TypeScript"],
    ogImage: "/og.png",
    siteUrl: "https://portfolio-ten-plum-98.vercel.app",
    author: "Gokul Senthilkumar",
  },

  // ─── SOCIAL LINKS ───────────────────────────────────────────────────────────
  socialLinks: [
    { platform: "github",    url: "https://github.com/gokulsenthilkumar3",                 icon: "Github"   },
    { platform: "linkedin",  url: "https://www.linkedin.com/in/gokulsenthilkumar3/",       icon: "Linkedin" },
    { platform: "twitter",   url: "https://x.com/GokulKangeyanS",                         icon: "Twitter"  },
    { platform: "email",     url: "mailto:gokulsenthilkumar3@gmail.com",                   icon: "Mail"     },
    { platform: "zohomail",  url: "mailto:gokulsenthilkumar3@zohomail.in",                 icon: "Mail"     },
  ],

  // ─── GISCUS COMMENTING ────────────────────────────────────────────────────────
  // To enable comments, install the Giscus app on your GitHub repo.
  // Generate your configuration at https://giscus.app/ and paste the IDs below.
  giscus: {
    repo: "gokulsenthilkumar3/Portfolio",
    repoId: "R_kgDOMf4eUA",
    category: "Announcements",
    categoryId: "DIC_kwDOMf4eUM4DA_n-",
    mapping: "pathname",
  },

  // ─── EDUCATION ──────────────────────────────────────────────────────────────
  education: [
    {
      id: "kongu",
      institution: "Kongu Engineering College",
      degree: "M.Sc Software Systems (5 years integrated)",
      field: "Software Systems",
      period: { start: "2020-09-01", end: "2025-05-31", present: false },
      grade: "2020-2025",
      achievements: []
    }
  ],

  // ─── EXPERIENCE ─────────────────────────────────────────────────────────────
  experiences: [
    {
      id: "cloudassert-fte",
      company: "CloudAssert",
      role: "Software Development Engineer in Test",
      location: "Coimbatore, Tamil Nadu, India",
      period: { start: "2025-08-01", present: true },
      description: "Full-time SDET ensuring robust quality gates and test automation frameworks.",
      achievements: ["Write automated regression tests in Playwright, Selenium and C# for release workflows", "Run K6 performance tests and integrate quality gates into Azure DevOps pipelines"],
      technologies: ["Playwright", "C#", "Selenium", "TestCafe", "K6", "Azure DevOps"],
      type: "full-time" as const,
    },
    {
      id: "cloudassert-intern",
      company: "CloudAssert",
      role: "Software Development Engineer in Test (Internship)",
      location: "Coimbatore, Tamil Nadu, India",
      period: { start: "2024-08-01", end: "2025-07-31", present: false },
      description: "Worked on Selenium automation, K6 performance checks, and Azure DevOps quality gates.",
      achievements: ["Built Selenium test automation and K6 performance-checking workflows as part of the quality team"],
      technologies: ["K6", "Azure DevOps", "Selenium"],
      type: "internship" as const,
    },
    {
      id: "emglitz",
      company: "Emglitz Technologies",
      role: "Junior Frontend Developer (Internship)",
      location: "Coimbatore, Tamil Nadu, India",
      period: { start: "2023-06-01", end: "2023-10-31", present: false },
      description: "Built responsive React UIs and contributed to frontend feature development for client-facing web applications.",
      achievements: [],
      technologies: ["React.js", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
      type: "internship" as const,
    }
  ],

  // ─── PROJECTS ───────────────────────────────────────────────────────────────
  projects: [
    // featured: true = shown first as selected work; false = listed in the archive.
    // Only add links.github for PUBLIC repositories. Without it the site says the code is private.
    {
      id: "evergreen", title: "EverGreen One",
      description: "A connected business workspace merging yarn operations, noolstitch job work, invoicing, GST, and customer ledgers.",
      technologies: ["TypeScript", "React", "NestJS", "Prisma"],
      category: "fullstack", featured: true, status: "in-progress" as const,
      images: ["/projects/evergreen-concept.webp"], date: "2026-02-08",
      links: {},
      problem: "Yarn and MSME teams need stock, production, billing, and customer records in one workflow.",
      responsibility: "Integrating operations and billing workspaces.",
      evidence: "The core system is built: a NestJS API, a React web app and a packaged Windows desktop app, in English and Tamil. It is not live with a customer yet."
      ,nextSteps: "Finish hardening the system, then pilot it with one business.",
      mediaCaption: "Concept illustration of connected business operations; not a screenshot.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "ultimate", title: "GrowthTrack Ultimate",
      description: "A local-first personal workspace that brings health, finance, work, family, and companion products into one control center.",
      technologies: ["JavaScript", "TypeScript", "React", "Docker"],
      category: "fullstack", featured: true, status: "in-progress" as const,
      images: ["/projects/ultimate-concept.webp"], date: "2026-09-14",
      links: {},
      problem: "Personal operations are scattered across separate applications.",
      responsibility: "Integrating independent products through one private workspace and gateway.",
      evidence: "Windows desktop versions 2.0.1 and 2.0.2 were released in November 2026. The companion apps are still in progress."
      ,nextSteps: "Finish the companion apps and connect them to the main workspace. Several planned areas are not built yet.",
      mediaCaption: "Concept illustration of the personal workspace; not a product screenshot.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "nexora", title: "Nexora",
      description: "One employee workspace for HR, finance, assets, helpdesk and project work, replacing two earlier apps of mine.",
      technologies: ["TypeScript", "Next.js", "NestJS", "PostgreSQL", "Docker"],
      category: "fullstack", featured: true, status: "in-progress" as const,
      images: ["/projects/nexora-concept.webp"], date: "2026-05-05",
      links: {},
      problem: "People, workplace, and support processes live in disconnected systems.",
      responsibility: "Combining the former applications around one identity, one permission model and one PostgreSQL database, and building the test suite that guards the merge.",
      evidence: "The main modules have working screens, APIs and row-level tenant security. In the last full test run, 1,473 tests passed and 25 failed. CI adds secret scanning, code analysis and dynamic security checks.",
      nextSteps: "Get the failing tests to zero, then migrate real HR data. It is not in production.",
      mediaCaption: "Concept illustration for Nexora; not a screenshot of a completed suite.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "lang", title: "Lang",
      description: "A statically typed programming language written in Rust, with its own type checker, bytecode VM and editor support.",
      technologies: ["Rust", "Compilers", "Type Inference", "LSP"],
      category: "tools", featured: false, status: "in-progress" as const,
      images: ["/projects/lang-concept.webp"], date: "2026-06-26",
      links: {},
      problem: "I wanted to understand how a language works end to end, from source text to running code, by building one.",
      responsibility: "Designing the language and writing the parser, type checker, VM, command line tool and language server.",
      evidence: "A working prototype: about 10,000 lines of Rust with a parser, Hindley-Milner type inference, a bytecode VM, a VS Code extension and 166 tests.",
      nextSteps: "The memory model, effect system and package manager are designed but not built yet.",
      mediaCaption: "Abstract illustration of syntax and verification ideas; not a screenshot of the toolchain.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "agroos", title: "AgroOS",
      description: "An India-focused agriculture platform for farm operations, IoT monitoring, cooperatives, direct sales, and cold-chain capacity.",
      technologies: ["TypeScript", "Next.js", "Prisma", "Playwright"],
      category: "fullstack", featured: false, status: "in-progress" as const,
      images: ["/projects/agroos-concept.webp"], date: "2026-09-13",
      links: { github: "https://github.com/gokulsenthilkumar3/AgroOS" },
      problem: "Farm data, sales, and logistics are often managed in separate tools.",
      responsibility: "Building the shared platform and module foundations.",
      evidence: "The repository contains a Next.js app, Prisma schema, and automated test setup; the roadmap marks further modules as MVP work."
      ,nextSteps: "Turn roadmap modules into verified user flows, especially where field operations, sales, and logistics need to share data.",
      mediaCaption: "Concept illustration of the intended agriculture platform; not a shipped interface.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "forgeos", title: "ForgeOS",
      description: "One evolving browser workspace for 14 developer tools, including VaultIQ and StackForge.",
      technologies: ["TypeScript", "Go", "PostgreSQL", "pnpm"],
      category: "fullstack", featured: false, status: "in-progress" as const,
      images: ["/projects/forgeos-concept.webp"], date: "2026-09-13",
      links: {},
      problem: "Separate tools made workspace setup and product navigation fragmented.",
      responsibility: "Unifying modules, shared navigation, and workspace configuration.",
      evidence: "VaultIQ and StackForge have working entry points in the shared UI; the migration checklist still lists unfinished parity work."
      ,nextSteps: "Finish module parity, simplify the shared workspace experience, and document which of the former standalone tools are fully integrated.",
      mediaCaption: "Concept illustration for the unified developer workspace; not a product screenshot.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "verilexai", title: "VeriLex AI",
      description: "A research and productivity workspace for Indian audit, tax, document review, and legal compliance teams.",
      technologies: ["TypeScript", "Next.js", "Prisma"],
      category: "ai", featured: false, status: "in-progress" as const,
      images: ["/projects/verilexai-concept.webp"], date: "2026-05-31",
      links: {},
      problem: "Audit evidence, tax work, documents, and compliance research need reviewable context.",
      responsibility: "Combining those workflows in a single application.",
      evidence: "The repository includes a Next.js app and Prisma data model. AI output is explicitly a draft for professional review."
      ,nextSteps: "Build reviewable evidence trails around the draft-generation workflow and keep professional sign-off explicit.",
      mediaCaption: "Concept illustration of a professional research workspace; not a product screenshot.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "findthemnow", title: "FindThemNow",
      description: "A lightweight missing-person search and safety web app with a modular JavaScript interface and offline-ready features.",
      technologies: ["JavaScript", "HTML", "CSS", "Service Worker"],
      category: "web", featured: false, status: "in-progress" as const,
      images: ["/projects/findthemnow-concept.webp"], date: "2026-03-31",
      links: {},
      problem: "Search and emergency information need to be quick to find, especially on limited connections.",
      responsibility: "Building the client-side interface, accessibility, and offline-friendly structure.",
      evidence: "The repository contains a working static web app, JavaScript modules, a manifest, and a service worker; its broader AI and law-enforcement ambitions are not represented here as shipped features."
      ,nextSteps: "Validate the emergency-information flow with real users before treating the more ambitious matching and coordination ideas as product capabilities.",
      mediaCaption: "Concept illustration for search and location; not a depiction of live search data.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "velo", title: "Velo",
      description: "An EV scooter-sharing concept for India's Tier-2 cities with a browser-based rider discovery and reservation prototype.",
      technologies: ["HTML", "CSS", "JavaScript"],
      category: "mobile", featured: false, status: "in-progress" as const,
      images: ["/projects/velo-screen.png"], date: "2026-09-13",
      links: { github: "https://github.com/gokulsenthilkumar3/Velo" },
      problem: "Local riders and operators need clearer access to scooter availability, reservations, and fleet information.",
      responsibility: "Designing the product and implementing the static rider-facing prototype.",
      evidence: "The repository includes a responsive rider UI prototype and product specifications; the planned Android app and backend are not yet implemented."
      ,nextSteps: "Test the rider discovery and reservation flow with operators; backend, fleet operations, and a native app remain proposed work.",
      mediaCaption: "Captured from the repository's static rider UI prototype. Scooter markers and availability are sample interface data, not a live fleet.",
      mediaType: "prototype" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "os", title: "OS",
      description: "Phase-zero research and architecture for a capability-based operating system with a proposed microkernel and live-update model.",
      technologies: ["Systems Research", "Architecture", "RFCs"],
      category: "tools", featured: false, status: "planned" as const,
      images: ["/projects/os-concept.webp"], date: "2026-06-26",
      links: {},
      problem: "The project explores security, update, and AI-workload constraints in operating-system design.",
      responsibility: "Documenting architecture, research questions, roadmap gates, and prototype directions.",
      evidence: "The repository describes phase zero as research and architecture, not a completed operating system."
      ,nextSteps: "Use the research questions and architecture gates to scope a first measurable prototype.",
      mediaCaption: "Abstract architecture illustration; this is not a running operating system.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Sep 2026"
    },
    {
      id: "forex-prediction", title: "Advancing Forex Prediction with Transformer Based Deep Learning Models",
      kind: "research" as const,
      description: "My M.Sc project compared GRU, Informer and Temporal Fusion Transformer models for forecasting exchange rates.",
      technologies: ["Python", "PyTorch", "Time series", "pytest"], category: "ai",
      featured: false, status: "completed" as const,
      images: ["/projects/forex-prediction.webp"], date: "2025-04-01",
      links: {},
      problem: "Can these models forecast tomorrow's exchange rate better than simply assuming it will not change? The original project did not make that comparison clearly enough, so in December 2026 I tested it again.",
      responsibility: "I rebuilt the pipeline so that each input window holds one currency and only uses prices known on that day. The models train on past years and are tested on a later year they have not seen, five times over. Automated tests check for look-ahead errors, and that each model can learn a pattern when one exists.",
      evidence: "In the re-test, none of the models beat a \"no change\" forecast, and they picked the right direction about half the time. With daily prices alone, the more complex models added nothing.",
      results: {
        caption: "6,474 next-day forecasts for five US dollar pairs, 2021 to 2025. One basis point (bps) is 0.01%. Theil's U below 1 would mean better than \"no change\"; every 95% interval includes 1. Neural models are averaged over three runs.",
        columns: ["Model", "Average error (bps)", "Theil's U", "Direction right"],
        rows: [
          ["No change", "37.88", "1.0000", "–"],
          ["Ridge", "37.91", "1.0008", "50.4%"],
          ["GRU", "37.90", "1.0011", "49.9%"],
          ["Informer", "37.93", "1.0019", "49.7%"],
          ["TFT", "37.93", "1.0019", "50.0%"],
        ],
      },
      nextSteps: "Prices alone were not enough, so a useful next test would add interest rates or news. The models here are compact versions with one fixed setup, so this does not rule out every design.",
      mediaCaption: "Concept illustration for the forecasting research; not a chart of results.",
      mediaType: "concept" as const,
      sourceReviewedAt: "Dec 2026"
    },
  ],

  // ─── SKILLS ─────────────────────────────────────────────────────────────────
  skills: [
    // Testing
    { id: "selenium",    name: "Selenium",      category: "testing",  proficiency: 5, color: "#43B02A", icon: "🧪", usage: "work" as const },
    { id: "playwright",  name: "Playwright",    category: "testing",  proficiency: 4, color: "#2EAD33", icon: "🎭", usage: "work" as const },
    { id: "k6",          name: "K6",            category: "testing",  proficiency: 5, color: "#7D64FF", icon: "⚡", usage: "work" as const },
    { id: "jest",        name: "Jest",          category: "testing",  proficiency: 4, color: "#C21325", icon: "✅", usage: "projects" as const },
    { id: "csharp",      name: "C# / .NET",     category: "backend",  proficiency: 3, color: "#512BD4", icon: "🔧", usage: "work" as const },
    // Frontend
    { id: "react",       name: "React",         category: "frontend", proficiency: 4, color: "#61DAFB", icon: "⚛️", usage: "projects" as const },
    { id: "nextjs",      name: "Next.js",       category: "frontend", proficiency: 4, color: "#000000", icon: "▲", usage: "projects" as const },
    { id: "typescript",  name: "TypeScript",    category: "frontend", proficiency: 4, color: "#3178C6", icon: "🔷", usage: "projects" as const },
    { id: "tailwind",    name: "Tailwind CSS",  category: "frontend", proficiency: 4, color: "#06B6D4", icon: "💨", usage: "projects" as const },
    // Backend
    { id: "nodejs",      name: "Node.js",       category: "backend",  proficiency: 4, color: "#339933", icon: "🟢", usage: "projects" as const },
    { id: "postgresql",  name: "PostgreSQL",    category: "backend",  proficiency: 3, color: "#4169E1", icon: "🐘", usage: "projects" as const },
    { id: "mongodb",     name: "MongoDB",       category: "backend",  proficiency: 3, color: "#47A248", icon: "🍃", usage: "projects" as const },
    { id: "python",      name: "Python",        category: "backend",  proficiency: 3, color: "#3776AB", icon: "🐍", usage: "projects" as const },
    { id: "nestjs",      name: "NestJS",        category: "backend",  proficiency: 3, color: "#E0234E", icon: "🐈", usage: "projects" as const },
    { id: "prisma",      name: "Prisma",        category: "backend",  proficiency: 3, color: "#2D3748", icon: "🔺", usage: "projects" as const },
    // DevOps
    { id: "github-actions", name: "GitHub Actions", category: "devops", proficiency: 3, color: "#2088FF", icon: "⚙️", usage: "projects" as const },
    { id: "azure-devops",name: "Azure DevOps",  category: "devops",   proficiency: 5, color: "#0078D4", icon: "☁️", usage: "work" as const },
    { id: "git",         name: "Git",           category: "devops",   proficiency: 4, color: "#F05032", icon: "🔀", usage: "work" as const },
    { id: "docker",      name: "Docker",        category: "devops",   proficiency: 3, color: "#2496ED", icon: "🐳", usage: "projects" as const },
    { id: "postman",     name: "Postman",       category: "tools",    proficiency: 5, color: "#FF6C37", icon: "🚀", usage: "work" as const },
    { id: "testcafe",    name: "TestCafe",      category: "testing",  proficiency: 4, color: "#09A8D0", icon: "☕", usage: "work" as const }
  ],

  // ─── CERTIFICATIONS ───────────────────────────────────────────────────────
  certifications: [
    {
      id: "azure-data-scientist",
      name: "Microsoft Certified: Azure Data Scientist Associate",
      issuer: "Microsoft",
      issued: "Oct 2025",
      expires: "Oct 2026",
      credentialId: "CF46B47AB0825559",
      url: "https://learn.microsoft.com/en-in/users/gokulkangeyans-3703/credentials/cf46b47ab0825559"
    }
  ],

  // ─── LANGUAGES ────────────────────────────────────────────────────────────
  languages: [
    { id: "tamil", name: "Tamil", proficiency: "Native / Mother tongue" },
    { id: "english", name: "English", proficiency: "Professional working proficiency" }
  ],

  // ─── NOW, USES AND STUDY PLAN ─────────────────────────────────────────────
  extras: {
    now: [
      "Working as an SDET at CloudAssert.",
      "Hardening EverGreen One for a first pilot with one business.",
      "Starting a Python backend study plan on 1 January 2027.",
    ],
    uses: [
      "Testing: Playwright, Selenium, TestCafe, K6 and Postman.",
      "Development: TypeScript, React, Next.js, NestJS and Python.",
      "Data: PostgreSQL and Prisma.",
      "Delivery: Azure DevOps, GitHub Actions and Docker.",
    ],
    updated: "2026-12-27",
    schedulingUrl: "",
    testimonials: [] as { name: string; role: string; quote: string; url?: string }[],
    // Only planned or in-progress study belongs here. Move a topic to `skills`
    // once you can build, explain, debug and deploy something with it.
    learning: {
      intro: "A plan, not a list of skills. A topic moves up to the lists above once I can build, explain, debug and deploy something with it.",
      stages: [
        {
          period: "Jan – Mar 2027",
          title: "Python backend",
          topics: ["Python in depth", "SQL and PostgreSQL", "FastAPI", "SQLAlchemy and Alembic", "Authentication", "pytest", "Docker and CI/CD", "LLM basics"],
          outcome: "A public pytest and Playwright repository, then a multi-tenant SaaS billing backend, load-tested with K6.",
        },
        {
          period: "Apr – Jun 2027",
          title: "Applied AI and cloud",
          topics: ["RAG and vector search", "Agents and MCP", "AI evaluation and safety", "AWS", "TypeScript and Next.js refresh"],
          outcome: "A knowledge assistant that cites its sources and is tested for wrong answers, and a full-stack AI product.",
        },
        {
          period: "From Jul 2027",
          title: "Data and platform",
          topics: ["Data pipelines", "Machine learning", "Kubernetes", "Observability", "System design"],
          outcome: "A data and analytics platform, with priorities reviewed after the first two stages.",
        },
      ],
    },
  },

  // ─── BLOG / INSIGHTS ─────────
  blog: blogDrafts,

  // ─── MICRO-BLOGS / INSIGHTS ─────────────────────────────────────────────────
  microblogs: []
}
