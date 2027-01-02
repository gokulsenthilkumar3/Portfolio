import { portfolioConfig } from '@/config/portfolio.config'
import { resumeConfig as resume } from '@/config/resume.config'
import { formatCertificationDates, formatExperiencePeriod, formatLanguages } from '@/lib/portfolio-helpers'
import type { PortfolioData } from '@/lib/portfolio-content'

const shortUrl = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')
const dates = (period: { start: string; end?: string; present?: boolean }) =>
  formatExperiencePeriod(period.start, period.end, period.present).replace('—', '-')

/**
 * One column, plain headings and real text, in reading order: resume scanners
 * (ATS) and AI readers can follow it. The PDF is printed from this same markup.
 */
export function ResumeDocument({ data }: { data: PortfolioData }) {
  const { personal } = data
  const links = [personal.linkedin, personal.github, data.seo.siteUrl].filter((url): url is string => Boolean(url))
  return <>
    <h1>{personal.name}</h1>
    <p className="resume-headline">{resume.headline}</p>
    <p className="resume-contact">{personal.location} | <span className="resume-phone">{resume.phone}</span> | <a href={'mailto:' + personal.email}>{personal.email}</a></p>
    <p className="resume-contact">{links.map((url, index) => <span key={url}>{index > 0 && ' | '}<a href={url}>{shortUrl(url)}</a></span>)}</p>
    <section><h2>Summary</h2><p>{resume.summary}</p></section>
    <section><h2>Work Experience</h2>{data.experiences.map((job) => {
      const points = job.achievements?.length ? job.achievements : [job.description].flat()
      return <div key={job.id} className="resume-entry">
        <div className="resume-row"><h3>{job.role}, {job.company}</h3> <p className="resume-when">{dates(job.period)}</p></div>
        <p className="resume-meta">{job.location && job.location.split(',')[0] + ' | '}{job.technologies.join(', ')}</p>
        <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
      </div>
    })}</section>
    <section><h2>Projects</h2>{resume.projects.map((project) => <div key={project.name} className="resume-entry">
      <div className="resume-row">
        <div className="resume-title"><h3>{project.name}</h3> <p className="resume-meta">{project.stack.join(', ')}{project.url && <> | <a href={project.url}>{shortUrl(project.url)}</a></>}</p></div>{' '}
        <p className="resume-when">{project.stage}</p>
      </div>
      <ul>{project.points.map((point) => <li key={point}>{point}</li>)}</ul>
    </div>)}</section>
    <section><h2>Skills</h2>{resume.skills.map(({ group, items }) => <p key={group}><strong>{group}:</strong> {items.join(', ')}</p>)}</section>
    <section><h2>Research</h2><div className="resume-entry"><h3>{resume.research.title}</h3><p>{resume.research.label}. {resume.research.text}</p></div></section>
    <section><h2>Education</h2>{data.education.map((item) => <div key={item.id} className="resume-entry"><div className="resume-row"><h3>{item.degree}, {item.institution}</h3> <p className="resume-when">{dates(item.period)} | {resume.grade}</p></div></div>)}</section>
    {data.certifications.length > 0 && <section><h2>Certifications</h2>{data.certifications.map((item) => <p key={item.id}>{item.name} ({formatCertificationDates(item).replace(' · ', ', ')})</p>)}</section>}
    <section><h2>Languages</h2><p>{formatLanguages(portfolioConfig.languages)}</p></section>
  </>
}
