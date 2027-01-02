/**
 * Text that belongs only on the resume. Job history, education, certificates and
 * contact links come from portfolio.config.ts, so they are never typed twice.
 *
 * After any change run `npm run resume` to rebuild public/Gokul_S_Resume.pdf.
 * List only what you can explain in an interview; planned study topics stay off the resume.
 */
export const resumeConfig = {
  headline: 'Software Development Engineer in Test (SDET)',
  phone: '+91 6369671252',
  summary:
    'SDET at CloudAssert working across manual, smoke and regression testing, automated checks in Playwright, Selenium and C#, bug fixes and UI/UX improvements. Designs, builds and tests full-stack products outside work with TypeScript, Python (FastAPI) and PostgreSQL. Growing towards backend and applied AI engineering.',
  skills: [
    { group: 'Testing', items: ['Manual testing', 'Smoke testing', 'Regression testing', 'API testing', 'End-to-end testing'] },
    { group: 'Test automation', items: ['Playwright', 'Selenium', 'TestCafe', 'Jest', 'pytest', 'Postman'] },
    { group: 'Languages', items: ['C#', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'Java'] },
    { group: 'Backend and data', items: ['.NET', 'FastAPI', 'SQLAlchemy', 'NestJS', 'Node.js', 'Prisma', 'REST APIs', 'PostgreSQL', 'MySQL', 'Redis'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'Tailwind CSS', 'Electron'] },
    { group: 'DevOps', items: ['Azure DevOps', 'GitHub Actions', 'CI/CD', 'Docker', 'Git'] },
    { group: 'AI and machine learning', items: ['PyTorch', 'Time-series forecasting', 'LLM API integration', 'Claude Code'] },
  ],
  /** Four at most, strongest first. Add `url` only for a live app that anyone can open. */
  projects: [
    {
      name: 'EverGreen One', stage: 'On trial',
      stack: ['TypeScript', 'React', 'NestJS', 'Prisma', 'PostgreSQL', 'Electron'],
      points: [
        'Designed and built an ERP for yarn and textile businesses: stock, production, job work, GST invoicing and customer ledgers.',
        'Runs in the browser and offline on Windows, in English and Tamil. Tested with Jest, Vitest and Playwright. One trial user.',
      ],
    },
    {
      name: 'Nexora', stage: 'In development',
      stack: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Docker'],
      points: [
        'Merged two earlier apps into one employee workspace for HR, finance, assets, help desk and projects, with a single login.',
        'Keeps each company\'s data apart with row-level security, backed by about 1,500 automated tests and security scans in CI.',
      ],
    },
    {
      name: 'TradeBridge', stage: 'In development',
      stack: ['Python', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'Next.js'],
      points: [
        'Built a platform that compares export markets and estimates the full cost of a shipment, including duty, tax and freight.',
        'Added JWT login, separate company accounts and an LLM advisor over stored trade records, with over 80 pytest tests in CI.',
      ],
    },
    {
      name: 'GrowthTrack Ultimate', stage: 'Released',
      stack: ['TypeScript', 'React', 'Express', 'SQLite', 'Electron'],
      points: ['Built a workspace for goals, tasks, health and finance that keeps its data on the user\'s own computer. Released Windows versions 2.0.1 and 2.0.2 in November 2026.'],
    },
  ] as { name: string; stage: string; stack: string[]; points: string[]; url?: string }[],
  research: {
    title: 'Advancing Forex Prediction with Transformer Based Deep Learning Models',
    label: 'M.Sc project',
    text: 'Compared GRU, Informer and Temporal Fusion Transformer models in PyTorch. A 2026 re-test on 6,474 unseen forecasts found that none beat a "no change" forecast.',
  },
  /** Shown beside the degree. */
  grade: 'CGPA 7.82/10',
}
