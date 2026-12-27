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
    'SDET working across testing and development: manual and smoke testing, automated checks in Playwright, Selenium and C#, K6 performance tests, bug fixes and interface design. Builds full-stack and backend products outside work with Python (FastAPI), TypeScript and PostgreSQL. Growing towards backend and applied AI engineering.',
  skills: [
    { group: 'Testing', items: ['Manual testing', 'Smoke testing', 'Regression testing', 'API testing', 'End-to-end testing', 'Load testing'] },
    { group: 'Test automation', items: ['Playwright', 'Selenium', 'TestCafe', 'Jest', 'pytest', 'Postman', 'K6'] },
    { group: 'Languages', items: ['C#', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'Java'] },
    { group: 'Backend and data', items: ['.NET', 'FastAPI', 'SQLAlchemy', 'NestJS', 'Node.js', 'Prisma', 'REST APIs', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'Tailwind CSS', 'Electron'] },
    { group: 'DevOps', items: ['Azure DevOps', 'GitHub Actions', 'CI/CD', 'Docker', 'Git'] },
    { group: 'AI and machine learning', items: ['PyTorch', 'Time-series forecasting', 'LLM API integration', 'Claude Code'] },
  ],
  projects: [
    {
      name: 'EverGreen One',
      stack: ['TypeScript', 'React', 'NestJS', 'Prisma', 'Electron'],
      points: ['ERP for textile and yarn businesses covering stock, job work, GST invoicing and ledgers, as web and Windows apps in English and Tamil. Tested with Jest, Vitest and Playwright; preparing for a first pilot.'],
    },
    {
      name: 'GrowthTrack Ultimate',
      stack: ['TypeScript', 'React', 'Electron', 'SQLite'],
      points: ['Local-first workspace for health, finance and work. Released Windows versions 2.0.1 and 2.0.2 in November 2026.'],
    },
    {
      name: 'Nexora',
      stack: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Docker'],
      points: ['Employee workspace for HR, finance, assets and helpdesk with row-level tenant security and about 1,500 automated tests. CI runs secret scanning, code analysis and dynamic security checks. In development.'],
    },
    {
      name: 'TradeBridge',
      stack: ['Python', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'Next.js'],
      url: 'https://github.com/gokulsenthilkumar3/Trader/tree/version1',
      points: ['Trade data platform with JWT login, tenant isolation, Alembic migrations and an LLM advisor that answers from stored trade records. Over 80 pytest tests run in GitHub Actions against PostgreSQL and Redis.'],
    },
    {
      name: 'Portfolio Website',
      stack: ['TypeScript', 'Next.js', 'Playwright', 'GitHub Actions'],
      url: 'https://github.com/gokulsenthilkumar3/Portfolio',
      points: ['Playwright tests cover navigation, forms, editing and phone layouts, and run in GitHub Actions.'],
    },
  ],
  research: {
    title: 'Advancing Forex Prediction with Transformer Based Deep Learning Models',
    label: 'M.Sc project',
    text: 'Compared GRU, Informer and Temporal Fusion Transformer models in PyTorch. A 2026 re-test on 6,474 unseen forecasts found that none beat a "no change" forecast.',
  },
  /** Shown beside the degree. */
  grade: 'CGPA 7.82/10',
}
