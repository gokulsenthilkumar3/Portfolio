import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { CareerPlan } from '@/components/portfolio/CareerPlan'
import { EditorialPage, EditorialPageSection } from '@/components/portfolio/designs/EditorialPage'
import { TestingPage } from '@/components/portfolio/TestingPage'
import { ResumeDocument } from '@/components/portfolio/ResumeDocument'
import { getLatestCheckRun } from '@/lib/ci-status'
import { getSitePages } from '@/lib/site-pages'
import { PrintButton } from '@/components/shared/PrintButton'

const titles: Record<string, string> = { now: 'What I am doing now', resume: 'Resume', sitemap: 'Sitemap', testing: 'How I test' }

// Asked at most every 30 minutes, so visitors do not wait for GitHub.
const latestCheckRun = unstable_cache(() => getLatestCheckRun(), ['latest-check-run'], { revalidate: 1800 })

type Props = { params: Promise<{ section: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params
  return { title: titles[section] || 'Page not found', alternates: { canonical: '/' + section } }
}

export default async function ContentPage({ params }: Props) {
  const { section } = await params
  if (!titles[section]) notFound()
  if (section === 'testing') return <TestingPage run={await latestCheckRun()} />
  const data = await getPublishedPortfolio()
  const { personal, extras } = data

  if (section === 'resume') return (
    <article id="resume" className="editorial-page resume-page">
      <nav aria-label="Breadcrumb" className="no-print"><Link href="/">Home</Link> / <span aria-current="page">{titles[section]}</span></nav>
      <div className="resume-actions no-print">{personal.resume && <a href={personal.resume} download>Download PDF</a>}<PrintButton /><Link href="/#contact">Contact</Link></div>
      <ResumeDocument data={data} />
    </article>
  )

  if (section === 'sitemap') return (
    <EditorialPage name="Sitemap" title="Sitemap." lead="Every page on this site.">
      {getSitePages(data).map(({ title, links }) => (
        <EditorialPageSection key={title} id={title.toLowerCase()} title={`${title}.`}>
          <ul className="ed-link-list">{links.map(({ label, href }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </EditorialPageSection>
      ))}
    </EditorialPage>
  )

  const updated = new Date(extras.updated)
  return (
    <EditorialPage name="Now" title="What I am doing now." lead={<>A short update on my current work, the tools I use and where I am heading.{!Number.isNaN(updated.getTime()) && ` Last updated ${updated.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`}</>}>
      <EditorialPageSection id="current" title="At the moment.">
        <ul className="ed-plain-list">{extras.now.map((item) => <li key={item}>{item}</li>)}</ul>
      </EditorialPageSection>
      <EditorialPageSection id="tools" title="Tools I use." intro={<>The full list, with where I used each one, is under <Link href="/#skills">Skills</Link>.</>}>
        <ul className="ed-plain-list">{extras.uses.map((item) => <li key={item}>{item}</li>)}</ul>
      </EditorialPageSection>
      {extras.learning.stages.length > 0 && (
        <EditorialPageSection id="career-plan" title="Career plan." intro={extras.learning.intro}>
          <CareerPlan stages={extras.learning.stages} />
        </EditorialPageSection>
      )}
    </EditorialPage>
  )
}
