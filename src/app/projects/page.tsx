import type { Metadata } from 'next'
import Link from 'next/link'
import { EditorialPage } from '@/components/portfolio/designs/EditorialPage'
import { ForexChart } from '@/components/portfolio/ForexChart'
import { ProjectShot } from '@/components/portfolio/ProjectShot'
import { formatMonth, getProjectStage, sortByNewest } from '@/lib/portfolio-helpers'
import { getPublishedPortfolio } from '@/lib/server/portfolio'

export const metadata: Metadata = {
  title: 'All projects',
  description: 'Every project by Gokul Senthilkumar, newest first, with its current stage and whether the code is public.',
  alternates: { canonical: '/projects' },
}

export default async function ProjectsPage() {
  const { projects } = await getPublishedPortfolio()
  const products = projects.filter((project) => project.kind !== 'research')
  const open = products.filter((project) => project.links.github).length

  return (
    <EditorialPage name="Projects" title="All projects." lead={`${products.length} projects and my M.Sc research, newest first by start date. ${open} have public code you can read. For the rest, ask me for a demo.`}>
      <section className="ed-section ed-section--wide" aria-label="Project list">
        <ol className="ed-timeline ed-timeline--shots">
          {sortByNewest(projects).map((project) => (
            <li key={project.id}>
              {project.images[0] && project.mediaType !== 'concept' ? (
                <Link href={`/projects/${project.id}/`} className="ed-timeline__shot" tabIndex={-1} aria-hidden="true">
                  <ProjectShot id={project.id} src={project.cardImage || project.images[0]} alt="" sizes="(max-width: 640px) 90vw, 400px" />
                </Link>
              ) : project.id === 'forex-prediction' ? (
                <Link href={`/projects/${project.id}/`} className="ed-timeline__shot" tabIndex={-1} aria-hidden="true"><ForexChart small /></Link>
              ) : <span className="ed-timeline__shot ed-timeline__shot--text" aria-hidden="true">{project.title}</span>}
              <div>
                <p className="ed-timeline__date">Started {formatMonth(project.date)}</p>
                <h2><Link href={`/projects/${project.id}/`}>{project.title}</Link></h2>
                <p>{project.description}</p>
              </div>
              <p className="ed-timeline__state">
                <strong>{getProjectStage(project)}</strong>
                {project.links.github
                  ? <a href={project.links.github} target="_blank" rel="noreferrer" data-no-transition aria-label={`${project.title} source code`}>Source code</a>
                  : project.kind === 'research'
                    ? <Link href={`/projects/${project.id}/#evidence`}>See the results</Link>
                    : project.status === 'planned' ? <span>Private code</span> : <Link href="/#contact" aria-label={`Ask for a demo of ${project.title}`}>Ask for a demo</Link>}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </EditorialPage>
  )
}
