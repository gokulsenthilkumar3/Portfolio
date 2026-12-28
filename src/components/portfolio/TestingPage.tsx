import { EditorialPage, EditorialPageSection } from '@/components/portfolio/designs/EditorialPage'
import { testingConfig } from '@/config/testing.config'
import type { CheckRun } from '@/lib/ci-status'

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" data-no-transition>{children}</a>
}

export function TestingPage({ run }: { run: CheckRun | null }) {
  const { steps, bugs, checks, code, runsUrl, fileUrl } = testingConfig
  return (
    <EditorialPage name="How I test" title="How I test." lead="My work at CloudAssert is private, so here is the same way of working on something you can open: this website.">
      <EditorialPageSection id="steps" title="From click to test.">
        <ol className="ed-facts-list">{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </EditorialPageSection>
      <EditorialPageSection id="bugs" title="Bugs that became tests." intro="Three problems I found by using this site, and what now stops each one from coming back.">
        <ul className="ed-facts-list">
          {bugs.map((bug) => (
            <li key={bug.title}>
              <h3>{bug.title}</h3>
              <div>
                <p><strong>Found:</strong> {bug.found}</p>
                <p><strong>Test:</strong> {bug.test} <Out href={fileUrl(bug.file)}>See the test file</Out></p>
              </div>
            </li>
          ))}
        </ul>
      </EditorialPageSection>
      <EditorialPageSection id="checks" title="Checks on every change." intro="GitHub runs these each time I push code.">
        <p className="ed-check" data-state={run ? (run.passed ? 'passed' : 'failed') : undefined}>
          {run ? <>{run.passed ? 'The latest version passed every check.' : 'The latest run found a problem.'} <Out href={run.url}>Open the run</Out></> : <Out href={runsUrl}>See the latest runs on GitHub</Out>}
        </p>
        <ul className="ed-facts-list">{checks.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ul>
      </EditorialPageSection>
      <EditorialPageSection id="code" title="Read the tests." intro="From my projects with public code.">
        <ul className="ed-facts-list">{code.map(({ label, note, url }) => <li key={label}><h3><Out href={url}>{label}</Out></h3><p>{note}</p></li>)}</ul>
      </EditorialPageSection>
    </EditorialPage>
  )
}
