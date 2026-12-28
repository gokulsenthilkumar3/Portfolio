const REPO = 'https://github.com/gokulsenthilkumar3/Portfolio'

/** Text for the How I test page. Only list a bug here if a test really covers it. */
export const testingConfig = {
  runsUrl: `${REPO}/actions/workflows/checks.yml`,
  steps: [
    ['Use it like a visitor', 'I open it on a phone, a laptop and a large monitor and click everything before I automate anything.'],
    ['Write down what broke', 'What I did, what I expected and what happened instead. If I cannot repeat it, I am not done looking.'],
    ['Fix the cause', 'Then I look for other places with the same mistake.'],
    ['Add a test', 'It checks what a visitor sees, so it still works when the code behind it changes.'],
  ],
  bugs: [
    { title: 'Menu links worked only once', found: 'I clicked the same menu link a second time and the page did not move.', test: 'Clicks every section link more than once, on a phone and a laptop, and checks that the section stops right below the header.', file: 'home.spec.ts' },
    { title: 'The page list would not scroll', found: 'In the Find a page window, the wheel moved the page behind it and the last projects were out of reach.', test: 'Scrolls the list to the last project and checks that the page behind stays still.', file: 'features.spec.ts' },
    { title: 'Dark browsers repainted the site', found: 'In a dark browser the colours changed and my photo was hard to see.', test: 'Opens the site in a dark browser and checks the real colours of the page, photo and buttons.', file: 'designs.spec.ts' },
  ],
  checks: [
    ['Types and code rules', 'TypeScript and ESLint catch simple mistakes first.'],
    ['Structure', 'A small script finds unused files and private server code that could reach the browser.'],
    ['Build', 'The real production version is built, and the tests run against that.'],
    ['Browser tests', 'Playwright checks the links, the contact form, the private editor, the resume and the layout on several screen sizes.'],
  ],
  code: [
    { label: 'This portfolio', note: 'Playwright', url: `${REPO}/tree/main/e2e` },
    { label: 'TradeBridge', note: 'pytest for the API, Playwright for the screens', url: 'https://github.com/gokulsenthilkumar3/Trader/tree/version1/backend/tests' },
    { label: 'AgroOS', note: 'Unit tests and Playwright', url: 'https://github.com/gokulsenthilkumar3/AgroOS/blob/main/TESTING.md' },
  ],
  fileUrl: (file: string) => `${REPO}/blob/main/e2e/${file}`,
}
