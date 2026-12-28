import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, Github } from 'lucide-react'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { getProjectStage, sortByNewest } from '@/lib/portfolio-helpers'
import { ForexChart } from '@/components/portfolio/ForexChart'
import { ZoomShot } from '@/components/portfolio/ZoomShot'
import { ResultsTable } from '@/components/portfolio/ResultsTable'
import { ReadingProgress } from '@/components/shared/ReadingProgress'

const STAGE_NOTES: Record<string, string> = {
  'Live': 'Online and open to everyone.',
  'Released': 'You can install it. Ask me for a copy.',
  'On trial': 'A first user is trying it.',
  'In development': 'The main parts work. I am still building.',
  'Prototype': 'A first version you can click through.',
  'Early prototype': 'Research with some working code.',
}

type Props = { params: Promise<{ slug: string }> }

async function getProject(slug: string) {
  const data = await getPublishedPortfolio()
  return data.projects.find((project) => project.id === slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) return { title: 'Project not found' }
  return { title: project.title, description: project.description, alternates: { canonical: '/projects/' + slug }, openGraph: { title: project.title, description: project.description, images: ['/projects/' + slug + '/opengraph-image'] } }
}

export default async function ProjectCaseStudy({ params }: Props) {
  const { slug } = await params
  const project = await getProject(slug)
  if (!project) notFound()

  const data = await getPublishedPortfolio()
  const projects = sortByNewest(data.projects).filter(p => p.kind !== 'research')
  const index = projects.findIndex(p => p.id === slug)
  const previous = index > 0 ? projects[index - 1] : undefined
  const next = index >= 0 ? projects[index + 1] : undefined

  const status = getProjectStage(project)
  const stageNote = STAGE_NOTES[status]
  const started = project.date && new Date(project.date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
  const isConcept = project.mediaType === 'concept'

  return (
    <article className="case-study">
      <ReadingProgress />
      <div className="case-study__shell">
        <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/projects/">Projects</Link> / <span aria-current="page">{project.title}</span></nav>
        <p className="case-study__eyebrow">{project.kind === 'research' ? 'Research' : 'Project'} / {status}</p>
        <h1>{project.title}</h1>
        <p className="case-study__intro">{project.description}</p>
        <div className="case-study__links">
          {project.links.github && <a href={project.links.github} target="_blank" rel="noreferrer" data-no-transition><Github aria-hidden="true" /> View repository <ArrowUpRight aria-hidden="true" /></a>}
          {!project.links.github && <Link href="/#contact" data-no-transition>Private code · ask for a demo <ArrowUpRight aria-hidden="true" /></Link>}
          {project.links.live && <a href={project.links.live} target="_blank" rel="noreferrer" data-no-transition>Open live project <ArrowUpRight aria-hidden="true" /></a>}
          {project.id === 'portfolio' && <Link href="/testing/">How it is tested</Link>}
        </div>

        {project.images[0] && !isConcept && (
          <figure className="case-study__media">
            <ZoomShot id={project.id} src={project.images[0]} phoneSrc={project.phoneImage} alt={project.mediaCaption || `${project.title} screen`} sizes="(max-width: 900px) 92vw, 1100px" priority />
            {project.mediaCaption && <figcaption>{project.mediaCaption}</figcaption>}
          </figure>
        )}

        {project.id === 'forex-prediction' && <div className="case-study__media"><ForexChart /></div>}

        <div className="case-study__grid">
          <div className="case-study__body">
            <section id="problem"><h2>The problem</h2><p>{project.problem || project.description}</p></section>
            <section id="contribution"><h2>My contribution</h2><p>{project.responsibility || 'I designed and built it.'}</p></section>
            <section id="evidence"><h2>What works today</h2><p>{project.evidence || project.description}</p>{project.results && <ResultsTable results={project.results} />}</section>
            {project.moreScreens && project.moreScreens.length > 0 && (
              <div className="case-study__more">
                {project.moreScreens.map((screen) => (
                  <figure key={screen.src}>
                    <ZoomShot id={project.id} src={screen.src} alt={screen.caption} sizes="(max-width: 900px) 92vw, 720px" />
                    <figcaption>{screen.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            {project.nextSteps && <section id="next-steps"><h2>What comes next</h2><p>{project.nextSteps}</p></section>}
          </div>
          <aside className="case-study__aside" aria-label="Project facts">
            <nav aria-label="Table of contents"><a href="#problem">The problem</a><a href="#contribution">My contribution</a><a href="#evidence">What works today</a>{project.nextSteps && <a href="#next-steps">What comes next</a>}</nav>
            <dl className="case-study__facts">
              <div><dt>Status</dt><dd><strong>{status}</strong>{stageNote && <span>{stageNote}</span>}</dd></div>
              {started && <div><dt>Started</dt><dd>{started}</dd></div>}
              {project.sourceReviewedAt && <div><dt>Updated</dt><dd>{project.sourceReviewedAt}</dd></div>}
              <div><dt>Code</dt><dd>{project.links.github ? 'Public on GitHub' : 'Private'}</dd></div>
            </dl>
            <div className="case-study__built">
              <h2>Built with</h2>
              <ul>{(project.technologies || project.tech || []).map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </aside>
        </div>
        <nav className="case-study__links" aria-label="More projects">{previous && <Link href={'/projects/' + previous.id}>← {previous.title}</Link>}{next && <Link href={'/projects/' + next.id}>{next.title} →</Link>}</nav>
      </div>
    </article>
  )
}
