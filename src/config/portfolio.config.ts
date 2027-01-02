/**
 * 🎯 CENTRALIZED PORTFOLIO CONFIG
 *
 * Curated baseline for portfolio content.
 * The public page uses this curated content as its source of truth. External
 * profile data can be reviewed separately by an administrator before publishing.
 */

import { blogDrafts } from './blog-drafts'

export const portfolioConfig = {
  // ─── PERSONAL INFO ──────────────────────────────────────────────────────────
  personal: {
    name: "Gokul Senthilkumar",
    title: "Software Development Engineer in Test",
    heroHeading: "I test the seams. <em>Then I build.</em>",
    aboutManifesto: "At work I test releases and help fix what breaks. In my own time I build the kind of software I would want to test.",
    tagline: "SDET at CloudAssert, working across testing and development. Outside work, I design and build full-stack products. Next, I am moving into Python backend engineering and applied AI.",
    bio: "I started in frontend development and moved into quality engineering. At CloudAssert I do manual and smoke testing, automate some of the checks, fix bugs and design parts of the interface. My projects range from business software to developer tools.",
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
  },

  // ─── ABOUT SECTION ──────────────────────────────────────────────────────────
  about: {
    title: "Experience.",
    projectsHeading: "Selected work.",
    projectsIntro: "Three of my own products, with what works today and what comes next. The code is private, but I am happy to give a demo.",
    skillsHeading: "Skills.",
    skillsIntro: "Each one with the job or project where I used it.",
    contactHeading: "Get in touch.",
    contactDesc: "Ask about a project, request a demo or share an idea. I am not looking for a new role right now.",
  },

  // ─── SEO ────────────────────────────────────────────────────────────────────
  seo: {
    title: "Gokul Senthilkumar | SDET & Full-Stack Developer",
    description: "Gokul Senthilkumar is an SDET at CloudAssert who also builds full-stack products. See the projects, experience, skills and resume.",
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
      url: "https://www.cloudassert.com/",
      fallbackUrl: "https://hybr.com/", // CloudAssert's product. Used while the company site is down.
      role: "Software Development Engineer in Test",
      location: "Coimbatore, Tamil Nadu, India",
      period: { start: "2025-08-01", present: true },
      description: "SDET working across testing and development.",
      achievements: ["Test each product release with the team in Azure DevOps, through manual, smoke and regression testing", "Automate selected checks in Playwright, Selenium and C#", "Fixed 20 product bugs, and improved features and UI/UX, working in the code as well as testing it"],
      technologies: ["Playwright", "C#", "Selenium", "TestCafe", "Azure DevOps"],
      type: "full-time" as const,
    },
    {
      id: "cloudassert-intern",
      company: "CloudAssert",
      role: "Software Development Engineer in Test (Internship)",
      location: "Coimbatore, Tamil Nadu, India",
      period: { start: "2024-08-01", end: "2025-07-31", present: false },
      description: "Worked on Selenium test automation as part of the quality team.",
      achievements: ["Worked on Selenium test automation as part of the quality team"],
      technologies: ["Selenium", "Azure DevOps"],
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
    // stage is the short label in the full list at /projects/. That list sorts itself by date.
    {
      id: "evergreen", title: "EverGreen One",
      description: "Business software for yarn and textile companies, joining stock, production, job work, GST invoicing and customer ledgers in one place.",
      technologies: ["TypeScript", "React", "NestJS", "Prisma", "PostgreSQL", "Electron"],
      category: "fullstack", featured: true, status: "in-progress" as const, stage: "On trial",
      images: ["/projects/evergreen-compact.webp"], phoneImage: "/projects/evergreen-phone.webp", cardImage: "/projects/evergreen-card.webp", date: "2026-01-26",
      links: {},
      problem: "A yarn mill weighs cotton at the gate, tests it, stores it, spins it, sends some out for job work and bills the customer. When each step has its own notebook or spreadsheet, stock and accounts stop matching, and nobody can say where a lot went.",
      responsibility: "I designed and built the whole product: the database, the NestJS API, the React web app, the Windows desktop app and the tests. I also built the separate admin portal I use to manage customers and licences.",
      evidence: "A mill can record cotton coming in, follow each lot through production and job work, track stock, raise GST invoices and see what each customer owes. It runs in the browser or offline on Windows, in English and Tamil. One trial user has access today.",
      nextSteps: "Prove the full path from the gate to the accounts in a real mill, connect the weighbridge and test the Tally export with an accountant. Support for rice, oil and textile mills is being built.",
      mediaCaption: "The dashboard a mill owner sees first.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "ultimate", title: "GrowthTrack Ultimate",
      description: "A personal workspace for health, finance, work and family that keeps its data on your own computer.",
      technologies: ["TypeScript", "React", "Express", "SQLite", "Electron"],
      category: "fullstack", featured: true, status: "in-progress" as const, stage: "Released",
      images: ["/projects/ultimate-compact.webp"], phoneImage: "/projects/ultimate-phone.webp", cardImage: "/projects/ultimate-card.webp", date: "2026-04-20",
      links: {},
      problem: "Health, money, work and family details usually sit in many separate apps, each with its own login and its own copy of your data. I wanted one place for all of it, on my own computer.",
      responsibility: "I designed and built the main app, its API and database, the Windows version and the gateway that connects the companion apps. I also moved my earlier ideas app, Idea Vault, into it.",
      evidence: "Goals, habits, tasks, notes, health, training and finance work in one app, along with a 3D body model that follows your measurements. Windows versions 2.0.1 and 2.0.2 came out in November 2026.",
      nextSteps: "Release version 2.0.6 with the fixes made since then, then finish the family, shares and forex companion apps so they feel like one product.",
      mediaCaption: "How each skill connects, with a level and a next step.",
      moreScreens: [{ src: "/projects/ultimate-screen.webp", caption: "The skills page, with the next thing to practise." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "nexora", title: "Nexora",
      description: "One employee workspace for HR, finance, assets, help desk and project work. It replaces two of my earlier apps.",
      technologies: ["TypeScript", "Next.js", "NestJS", "PostgreSQL", "Docker"],
      category: "fullstack", featured: true, status: "in-progress" as const, stage: "In development",
      images: ["/projects/nexora-compact.webp"], phoneImage: "/projects/nexora-phone.webp", cardImage: "/projects/nexora-card.webp", date: "2026-05-05",
      links: {},
      problem: "In a small company, leave, payroll, laptops, support tickets and project work often live in different tools. People enter the same details again and again, and approvals get lost between them.",
      responsibility: "I merged two of my earlier apps into one, with a single login, one set of permissions and one PostgreSQL database. I built the services and screens, and the tests that protect the merge.",
      evidence: "Staff records, leave, payroll records, expenses, assets, help desk, projects and a wiki work in one app, and each company's data is kept apart inside the database.",
      nextSteps: "Finish testing it for every type of user, then move real HR data across and go live with a first company. Sending salary payments through a bank comes later.",
      mediaCaption: "A project board, with the type, size and priority of each task.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "lang", title: "Lang",
      description: "A statically typed programming language written in Rust, with its own type checker, bytecode VM and editor support.",
      technologies: ["Rust", "Compilers", "Type Inference", "LSP"],
      category: "tools", featured: false, status: "in-progress" as const, stage: "Prototype",
      images: ["/projects/lang-full.webp"], cardImage: "/projects/lang-card.webp", date: "2026-06-26",
      links: {},
      problem: "I use programming languages every day but did not know what happens between typing code and seeing it run. Building one was the most direct way to learn, and I wanted its error messages to be in plain English.",
      responsibility: "I designed the language and built each part in Rust: the parser, the type checker, the virtual machine that runs the code, the command line tool and the editor support.",
      evidence: "You can write, check, format and run small programs with functions, loops, structs and arrays. The type checker works out most types by itself, and a VS Code extension shows errors as you type. It is about 10,000 lines of Rust.",
      nextSteps: "Build the parts that exist only as designs: the memory safety model, effect tracking and the package manager. It runs on a virtual machine today and does not produce native programs.",
      mediaCaption: "A small program written in Lang.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "agroos", title: "AgroOS",
      description: "An India-focused agriculture platform for farm operations, IoT monitoring, cooperatives, direct sales, and cold-chain capacity.",
      technologies: ["TypeScript", "Next.js", "Prisma", "Playwright"],
      category: "fullstack", featured: false, status: "in-progress" as const, stage: "In development",
      images: ["/projects/agroos-full.webp"], cardImage: "/projects/agroos-card.webp", date: "2026-09-13",
      links: { github: "https://github.com/gokulsenthilkumar3/AgroOS" },
      problem: "A farm business may track crops in a notebook, sales on the phone and cold storage through a middleman. With nothing joined up, it is hard to see problems early or know what the farm really earns.",
      responsibility: "I designed the platform and built the Next.js app, the database model, the roles and permissions for each organisation, the farm screens and the tests.",
      evidence: "With a demo account you can manage farms, crops, livestock, eggs, finance and alerts, and see weather, market prices and simple advice for the crop.",
      nextSteps: "Connect real sensors and online payments, then try one complete journey with a real farmer, from harvest to cold storage to sale.",
      mediaCaption: "The daily overview of a farm.",
      moreScreens: [{ src: "/projects/agroos-2-full.webp", caption: "Following each crop batch from planting to harvest." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "forgeos", title: "ForgeOS",
      description: "One browser workspace for 15 developer tools, including VaultIQ and StackForge.",
      technologies: ["TypeScript", "Next.js", "NestJS", "PostgreSQL", "Docker"],
      category: "fullstack", featured: false, status: "in-progress" as const, stage: "In development",
      images: ["/projects/forgeos-full.webp"], cardImage: "/projects/forgeos-card.webp", date: "2026-05-05",
      links: {},
      problem: "Developers jump between many small tools for commits, screenshots, regular expressions, load tests and AI prompts. Each one has its own setup and login, and none of them share anything.",
      responsibility: "I brought my separate tools into one app with a shared login, workspaces, navigation and database. I also built the background runner that lets a tool keep working after you close the page.",
      evidence: "15 tools open inside one workspace, and you can switch off the ones you do not need. For example, you can compare text, folders and screenshots, test regular expressions, generate starter projects and watch whether a site is up. Each covers the everyday basics.",
      nextSteps: "Bring over the missing features tool by tool, starting with running load tests in the background. Today that tool only writes the script.",
      mediaCaption: "Comparing two versions of a function in the Comparer tool.",
      moreScreens: [{ src: "/projects/forgeos-2-full.webp", caption: "StackForge builds a starter project and shows every file before you download it." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "verilexai", title: "VeriLex AI",
      description: "A workspace that keeps audit, wealth and legal records together for people with ties to more than one country.",
      technologies: ["TypeScript", "Next.js", "Prisma", "Supabase"],
      category: "ai", featured: false, status: "in-progress" as const, stage: "In development",
      images: ["/projects/verilexai-full.webp"], cardImage: "/projects/verilexai-card.webp", date: "2026-05-31",
      links: {},
      problem: "Someone who lives in one country and owns assets in another has audit papers, asset records and legal questions in different places. Mixing up which country's rules apply is an easy and costly mistake.",
      responsibility: "I designed and built the app: the data model that keeps people, countries and cases separate, private file uploads, the screens and the tests.",
      evidence: "You can add people and their countries, track assets in each currency, organise audits and legal matters, and store private evidence files. A public page links to official legal sources for India, the US, the EU and Singapore. It does not calculate tax or give legal advice.",
      nextSteps: "Move to a hosted PostgreSQL database and private storage, then have qualified tax and legal reviewers check it before anyone relies on it.",
      mediaCaption: "Audit, wealth and legal records side by side.",
      moreScreens: [{ src: "/projects/verilexai-2-full.webp", caption: "Every audit record, with its person, country and due date." }, { src: "/projects/verilexai-3-full.webp", caption: "The public page that points to official legal sources." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "findthemnow", title: "FindThemNow",
      description: "A web app for reporting missing people, where a reviewer checks every case before the public can see it.",
      technologies: ["JavaScript", "Supabase", "PostgreSQL", "Playwright"],
      category: "web", featured: false, status: "in-progress" as const, stage: "Prototype",
      images: ["/projects/findthemnow-full.webp"], cardImage: "/projects/findthemnow-card.webp", date: "2026-03-31",
      links: {},
      problem: "When someone goes missing, reports spread quickly without checks, and wrong or old details can cause harm. Families need one clear page, and the public needs a safe way to share what they saw.",
      responsibility: "I designed and built the web app, the database rules that keep private reports private, the review process and the tests.",
      evidence: "A family can sign in by email, save a private report with photos and send it for review. Once approved, the case can be searched and shared, and people can report sightings, which are reviewed too.",
      nextSteps: "Put it online, then improve the process with people who handle these cases. It does not contact the police, so a family should always do that first.",
      mediaCaption: "A reviewer checks each report before it becomes public.",
      moreScreens: [{ src: "/projects/findthemnow-2-full.webp", caption: "Reporting someone in three short steps." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "velo", title: "Velo",
      description: "An EV scooter-sharing concept for India's Tier-2 cities with a browser-based rider discovery and reservation prototype.",
      technologies: ["HTML", "CSS", "JavaScript"],
      category: "mobile", featured: false, status: "in-progress" as const, stage: "Prototype",
      images: ["/projects/velo-full.webp"], cardImage: "/projects/velo-card.webp", date: "2026-09-13",
      links: { github: "https://github.com/gokulsenthilkumar3/Velo" },
      problem: "In smaller Indian cities, short trips often depend on finding an auto or owning a bike. Shared scooters could help, but only if riders can see what is nearby, how much charge it has and where they may park.",
      responsibility: "I wrote the product plan and system design, then designed and built the rider screens in plain HTML, CSS and JavaScript.",
      evidence: "In the prototype you can search and filter scooters, see them on a map, check battery, price and parking rules, and hold one for 10 minutes with a live countdown.",
      nextSteps: "Show the booking flow to riders and a local operator first. If it holds up, build the server and the Android app.",
      mediaCaption: "Finding a scooter near you in Coimbatore.",
      mediaType: "prototype" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "os", title: "OS",
      description: "Research and early Rust code for an operating system where every program gets only the permissions it is given.",
      technologies: ["Rust", "Operating systems", "Design documents"],
      category: "tools", featured: false, status: "planned" as const, stage: "Early prototype",
      images: ["/projects/os-full.webp"], cardImage: "/projects/os-card.webp", date: "2026-06-26",
      links: {},
      problem: "On most systems, a program you run can reach far more than it needs, and many updates need a restart. I wanted to study whether a small kernel with strict permissions could avoid both.",
      responsibility: "I wrote the design documents, the roadmap and the research questions, and built the first Rust experiments.",
      evidence: "Five design proposals are written. A small Rust prototype can hand out permissions, limit them and take them back, and the first kernel parts exist as code with unit tests. It does not start on a computer yet.",
      nextSteps: "Measure existing systems for a fair comparison, finish the live update experiment, then get the kernel to start in an emulator.",
      mediaCaption: "Rust code that passes a permission on, but never more than you hold.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "tradebridge", title: "TradeBridge",
      description: "Helps a small exporter decide where to sell, what the shipment will really cost and whether the buyer is safe to deal with.",
      technologies: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "Redis", "Next.js", "TypeScript", "Tailwind CSS"],
      category: "fullstack", featured: false, status: "in-progress" as const, stage: "In development",
      images: ["/projects/tradebridge-full.webp"], cardImage: "/projects/tradebridge-card.webp", date: "2026-12-18",
      links: { github: "https://github.com/gokulsenthilkumar3/Trader" },
      problem: "A small exporter has to work out which country to sell to, what duty applies, what shipping will cost and whether a buyer is safe to deal with. The answers sit in many separate public sources that are hard to read.",
      responsibility: "I built the FastAPI backend, the programs that load official data from the UK, US, EU, UN and World Bank, the Next.js screens, the company accounts and permissions, and the tests that run on every change.",
      evidence: "You can compare markets for any of 6,897 product codes, using official trade figures for 2022 to 2024. It works out the full cost of a shipment with freight, insurance, duty and tax, and shows where the figures come from. It checks company names against the US, UN, UK and EU sanctions lists and sends an alert when a duty changes. Companies can also ask for quotes, place orders and question an advisor that answers from the stored records.",
      nextSteps: "Put it online and test it with a real exporter. Some rates are averages or a few years old, so a customs broker should confirm them.",
      moreScreens: [{ src: "/projects/tradebridge-2-full.webp", caption: "The marketplace, where companies post offers and requests. The companies shown are made up." }, { src: "/projects/tradebridge-3-full.webp", caption: "Duty on electric motors from India, with and without a trade agreement." }],
      mediaCaption: "The cost of shipping electric motors from India to the UK, with duty and tax.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "ecoloop", title: "EcoLoop",
      description: "A prototype for residents to book waste pickups, report problems and earn recycling points.",
      technologies: ["JavaScript", "Node.js", "SQLite"],
      category: "web", featured: false, status: "in-progress" as const, stage: "Prototype",
      images: ["/projects/ecoloop-full.webp"], cardImage: "/projects/ecoloop-card.webp", date: "2026-10-03",
      links: { github: "https://github.com/gokulsenthilkumar3/EcoLoop" },
      problem: "Residents often do not know when waste will be collected, where the nearest bin is or whether anyone read their complaint. That makes recycling harder than it should be.",
      responsibility: "I designed and built the browser app, the Node.js server, the accounts and the test that checks them.",
      evidence: "You can create an account, book a pickup, send a complaint, find nearby bins and spend reward points. Each account sees only its own data.",
      nextSteps: "Build the screens for collectors and city staff, so that a request reaches someone who can act on it. Waste photo recognition and notifications come after that.",
      mediaCaption: "The home screen, with collections, bins and points.",
      moreScreens: [{ src: "/projects/ecoloop-2-full.webp", caption: "Spending recycling points on rewards." }],
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "portfolio", title: "This portfolio",
      description: "The site you are reading, with its own editor and version history.",
      technologies: ["TypeScript", "Next.js", "React", "Playwright"],
      category: "web", featured: false, status: "in-progress" as const, stage: "Live",
      images: ["/projects/portfolio-full.webp"], cardImage: "/projects/portfolio-card.webp", date: "2024-08-06",
      links: { github: "https://github.com/gokulsenthilkumar3/Portfolio" },
      problem: "My old site was slow to update, so it was always behind my work. I wanted one that shows what I am building now and takes minutes to change.",
      responsibility: "I did all of it: the design, the code, the writing, the private editor and the tests.",
      evidence: "I can edit any section, preview it, publish it and go back to an earlier version without touching code. It also builds my resume, and it works well on a phone, a laptop and a large monitor.",
      nextSteps: "Publish the first articles.",
      mediaCaption: "The home page.",
      mediaType: "screenshot" as const,
      sourceReviewedAt: "Dec 2026"
    },
    {
      id: "forex-prediction", title: "Advancing Forex Prediction with Transformer Based Deep Learning Models",
      kind: "research" as const,
      description: "My M.Sc project compared GRU, Informer and Temporal Fusion Transformer models for forecasting exchange rates.",
      technologies: ["Python", "PyTorch", "Time series", "pytest"], category: "ai",
      featured: false, status: "completed" as const,
      images: [], date: "2025-04-01",
      links: {},
      problem: "Can these models forecast tomorrow's exchange rate better than simply assuming it will not change? The original project did not make that comparison clearly enough, so in December 2026 I tested it again.",
      responsibility: "I rebuilt the pipeline so that each input window holds one currency and only uses prices known on that day. The models train on past years and are tested on a later year they have not seen, five times over. Automated tests check for look-ahead errors, and that each model can learn a pattern when one exists. I then replayed the newer version of the app, with its simpler tree-based models, over prices from 2021 to April 2026.",
      evidence: "In the re-test, none of the models beat a \"no change\" forecast, and they picked the right direction about half the time. With daily prices alone, the more complex models added nothing. The newer app gave the same answer over 6,604 forecasts from January 2021 to April 2026: its safety check kept the \"no change\" forecast in 318 of 320 monthly tests.",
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
      sourceReviewedAt: "Dec 2026"
    },
  ],

  // ─── SKILLS ─────────────────────────────────────────────────────────────────
  skills: [
    // Testing
    { id: "playwright",  name: "Playwright",    category: "testing",  proficiency: 4, color: "#2EAD33", icon: "🎭", usage: "work" as const, usedIn: "Current role, this portfolio" },
    { id: "selenium",    name: "Selenium",      category: "testing",  proficiency: 5, color: "#43B02A", icon: "🧪", usage: "work" as const, usedIn: "CloudAssert internship and current role" },
    { id: "jest",        name: "Jest",          category: "testing",  proficiency: 4, color: "#C21325", icon: "✅", usage: "projects" as const, usedIn: "EverGreen One, Nexora" },
    { id: "csharp",      name: "C# / .NET",     category: "backend",  proficiency: 3, color: "#512BD4", icon: "🔧", usage: "work" as const, usedIn: "Current role" },
    // Frontend
    { id: "react",       name: "React",         category: "frontend", proficiency: 4, color: "#61DAFB", icon: "⚛️", usage: "projects" as const, usedIn: "Emglitz internship, EverGreen One, GrowthTrack" },
    { id: "nextjs",      name: "Next.js",       category: "frontend", proficiency: 4, color: "#000000", icon: "▲", usage: "projects" as const, usedIn: "Nexora, TradeBridge, this portfolio" },
    { id: "typescript",  name: "TypeScript",    category: "frontend", proficiency: 4, color: "#3178C6", icon: "🔷", usage: "projects" as const, usedIn: "EverGreen One, Nexora, this portfolio" },
    { id: "tailwind",    name: "Tailwind CSS",  category: "frontend", proficiency: 4, color: "#06B6D4", icon: "💨", usage: "projects" as const, usedIn: "Emglitz internship, Nexora, TradeBridge" },
    // Backend
    { id: "nodejs",      name: "Node.js",       category: "backend",  proficiency: 4, color: "#339933", icon: "🟢", usage: "projects" as const, usedIn: "GrowthTrack Ultimate, EcoLoop" },
    { id: "postgresql",  name: "PostgreSQL",    category: "backend",  proficiency: 3, color: "#4169E1", icon: "🐘", usage: "projects" as const, usedIn: "Nexora, TradeBridge" },
    { id: "python",      name: "Python",        category: "backend",  proficiency: 3, color: "#3776AB", icon: "🐍", usage: "projects" as const, usedIn: "TradeBridge, M.Sc research" },
    { id: "nestjs",      name: "NestJS",        category: "backend",  proficiency: 3, color: "#E0234E", icon: "🐈", usage: "projects" as const, usedIn: "EverGreen One, Nexora" },
    { id: "prisma",      name: "Prisma",        category: "backend",  proficiency: 3, color: "#2D3748", icon: "🔺", usage: "projects" as const, usedIn: "EverGreen One, AgroOS" },
    // DevOps
    { id: "github-actions", name: "GitHub Actions", category: "devops", proficiency: 3, color: "#2088FF", icon: "⚙️", usage: "projects" as const, usedIn: "EverGreen One, TradeBridge, this portfolio" },
    { id: "azure-devops",name: "Azure DevOps",  category: "devops",   proficiency: 5, color: "#0078D4", icon: "☁️", usage: "work" as const, usedIn: "CloudAssert internship and current role" },
    { id: "git",         name: "Git",           category: "devops",   proficiency: 4, color: "#F05032", icon: "🔀", usage: "work" as const, usedIn: "CloudAssert and all my projects" },
    { id: "docker",      name: "Docker",        category: "devops",   proficiency: 3, color: "#2496ED", icon: "🐳", usage: "projects" as const, usedIn: "Nexora, TradeBridge" },
    { id: "postman",     name: "Postman",       category: "tools",    proficiency: 5, color: "#FF6C37", icon: "🚀", usage: "work" as const, usedIn: "CloudAssert" },
    { id: "testcafe",    name: "TestCafe",      category: "testing",  proficiency: 4, color: "#09A8D0", icon: "☕", usage: "work" as const, usedIn: "CloudAssert" }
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
    { id: "tamil", name: "Tamil", proficiency: "Native" },
    { id: "english", name: "English", proficiency: "Professional" },
    { id: "spanish", name: "Spanish", proficiency: "Beginner" },
    { id: "german", name: "German", proficiency: "Beginner" },
    { id: "japanese", name: "Japanese", proficiency: "Beginner" },
  ],

  // ─── NOW PAGE: CURRENT WORK, TOOLS AND CAREER PLAN ────────────────────────────────────────────
  extras: {
    now: [
      "Working across testing and development as an SDET at CloudAssert.",
      "Improving EverGreen One during its first trial.",
      "Beginning the first stage of my career plan, Python backend engineering, in January 2027.",
    ],
    uses: [
      "Testing: Playwright is my current tool. I have also worked with Selenium, TestCafe and Postman.",
      "Development: TypeScript, React, Next.js, NestJS and Python.",
      "Data: PostgreSQL and Prisma.",
      "Delivery: Azure DevOps, GitHub Actions and Docker.",
    ],
    updated: "2026-12-27",
    // Only planned or in-progress study belongs here. Move a topic to `skills`
    // once you can build, explain, debug and deploy something with it.
    learning: {
      intro: "Where I am heading: from testing into backend and applied AI engineering. Each stage ends with something built and tested.",
      stages: [
        {
          period: "Jan – Mar 2027",
          title: "Python backend engineering",
          topics: ["Advanced Python", "SQL and PostgreSQL", "FastAPI", "SQLAlchemy and Alembic", "Authentication", "pytest", "Docker and CI/CD", "LLM fundamentals"],
          outcome: "Publish a pytest and Playwright test suite, then build a multi-tenant billing backend and load-test it with K6.",
        },
        {
          period: "Apr – Jun 2027",
          title: "Applied AI and cloud engineering",
          topics: ["RAG and vector search", "Agents and MCP", "AI evaluation and safety", "AWS", "Full-stack TypeScript"],
          outcome: "Build a knowledge assistant that cites its sources and is tested for wrong answers, then a full-stack AI product.",
        },
        {
          period: "From Jul 2027",
          title: "Data and platform engineering",
          topics: ["Data pipelines", "Machine learning", "Kubernetes", "Observability", "System design"],
          outcome: "Build a data and analytics platform.",
        },
      ],
    },
  },

  // ─── BLOG / INSIGHTS ─────────
  blog: blogDrafts,

  // ─── MICRO-BLOGS / INSIGHTS ─────────────────────────────────────────────────
  microblogs: []
}
