'use client'

import Image from 'next/image'
import { ForexChart } from '@/components/portfolio/ForexChart'
import { ProjectShot } from '@/components/portfolio/ProjectShot'
import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, ArrowUpRight, Check, Copy, LoaderCircle } from 'lucide-react'
import { EditableSection } from '@/components/admin/EditableSection'
import { useAdmin } from '@/components/admin/AdminProvider'
import { ResultsTable } from '@/components/portfolio/ResultsTable'
import { portfolioConfig } from '@/config/portfolio.config'
import { useContactForm } from '@/lib/hooks/use-contact-form'
import {
  countMonths,
  formatCertificationDates,
  formatDuration,
  formatExperiencePeriod,
  formatLanguages,
  getAvailabilityDisplay,
  getFeaturedProjects,
  getProjectTechnologies,
  getProjectYear,
  parseEmphasizedHeading,
} from '@/lib/portfolio-helpers'

function CompanyName({ name, url }: { name: string; url?: string }) {
  return url ? <a href={url} target="_blank" rel="noreferrer" data-no-transition>{name}</a> : name
}

export function EditorialIndexPortfolio({ companyLinks }: { companyLinks: Record<string, string> }) {
  const { portfolioData, openAdminPanel } = useAdmin()
  const { personal, about, projects, skills, experiences, education, certifications, extras } = portfolioData
  const { copied, status, statusMessage, mailtoHref, copyEmail, submitContactForm } = useContactForm(personal.email)

  const availability = getAvailabilityDisplay(personal.availability)
  const headingParts = parseEmphasizedHeading(personal.heroHeading)
  const selected = useMemo(() => getFeaturedProjects(projects), [projects])
  const allProjects = useMemo(() => projects.filter((project) => project.kind !== 'research'), [projects])
  const research = projects.find((project) => project.kind === 'research')
  const publicCode = allProjects.filter((project) => project.links.github).length
  // Counted from the job dates every time the page opens, so nobody has to update it.
  const total = countMonths(experiences.map((job) => job.period))
  const experience = formatDuration(total)
  const fullTime = countMonths(experiences.filter((job) => job.type === 'full-time').map((job) => job.period))
  const employers = new Set(experiences.map((job) => job.company)).size
  const { learning } = extras
  const profileLinks = [
    { label: 'GitHub', url: personal.github },
    { label: 'LinkedIn', url: personal.linkedin },
    { label: 'X', url: personal.twitter },
  ].filter((link): link is { label: string; url: string } => Boolean(link.url))
  const currentJob = experiences.find((job) => job.period.present)
  const skillColumns = [
    { label: 'At work', note: 'Used in my role at CloudAssert.', items: skills.filter((skill) => skill.usage === 'work') },
    { label: 'In my own projects', note: 'Used in my own products, research and college work.', items: skills.filter((skill) => skill.usage !== 'work') },
  ].filter((column) => column.items.length)

  return (
    <div className="ed-shell">
      <div className="ed-frame">
        <EditableSection label="Hero" onEdit={() => openAdminPanel('personal')}>
          <section id="home" className="ed-hero" aria-labelledby="ed-hero-title">
            <div className="ed-hero__left">
              <h1 id="ed-hero-title" className="ed-hero__title">
                {headingParts ? (
                  <>
                    {headingParts.before}
                    <em>{headingParts.emphasis}</em>
                    {headingParts.after}
                  </>
                ) : (
                  personal.heroHeading || personal.name
                )}
              </h1>
              <p className="ed-hero__lead">{personal.tagline}</p>
              <div className="ed-hero__actions">
                <Link href="#projects" className="ed-btn-solid">See the work</Link>
                <Link href="/resume/" className="ed-btn-outline">Resume</Link>
                <span className={`ed-status-pill ${availability.isAvailable ? 'is-live' : ''}`}>
                  <span className="ed-status-pill__dot" aria-hidden="true" />
                  {availability.shortLabel}
                </span>
              </div>
            </div>
            <aside className="ed-hero__right" aria-label="At a glance">
              <div className="ed-portrait-box">
                <Image
                  src={personal.avatar || '/profile-portrait.png'}
                  alt={`Portrait of ${personal.name}`}
                  fill
                  priority
                  sizes="(max-width: 960px) 90vw, 24vw"
                  className="ed-portrait-box__img"
                />
              </div>
              <dl className="ed-spec-table">
                <div><dt>Role</dt><dd>{personal.title}</dd></div>
                {currentJob && <div><dt>At</dt><dd><CompanyName name={currentJob.company} url={companyLinks[currentJob.id]} /></dd></div>}
                <div><dt>Experience</dt><dd>{experience}, with internships</dd></div>
                <div><dt>Based in</dt><dd>{personal.location}</dd></div>
                {learning.stages[0] && <div><dt>Next goal</dt><dd>{learning.stages[0].title}</dd></div>}
              </dl>
            </aside>
          </section>
        </EditableSection>

        <EditableSection label="Projects" onEdit={() => openAdminPanel('projects')}>
          <section id="projects" className="ed-section ed-section--wide" aria-labelledby="ed-work-heading">
            <header className="ed-section__head">
              <h2 id="ed-work-heading" className="ed-section__title">{about.projectsHeading}</h2>
              <p className="ed-section__intro">{about.projectsIntro}</p>
            </header>

            <div className="ed-features">
              {selected.map((project) => (
                <article key={project.id} className="ed-feature">
                  {project.mediaType !== 'concept' && project.images[0] && (
                    <Link href={`/projects/${project.id}`} className="ed-feature__shot" tabIndex={-1} aria-hidden="true">
                      <ProjectShot id={project.id} src={project.images[0]} phoneSrc={project.phoneImage} alt="" sizes="(max-width: 960px) 90vw, (max-width: 1440px) 52vw, 1000px" />
                    </Link>
                  )}
                  <div className="ed-feature__main">
                    <h3 className="ed-feature__title"><Link href={`/projects/${project.id}`}>{project.title}</Link></h3>
                    <p className="ed-feature__desc">{project.description}</p>
                    <dl className="ed-feature__facts">
                      {project.evidence && <div><dt>Works today</dt><dd>{project.evidence}</dd></div>}
                      {project.nextSteps && <div><dt>Next</dt><dd>{project.nextSteps}</dd></div>}
                    </dl>
                    <p className="ed-feature__stack">{getProjectTechnologies(project).join(', ')} ({getProjectYear(project)})</p>
                    <p className="ed-feature__links">
                      <Link href={`/projects/${project.id}`} aria-label={`Read more about ${project.title}`}>Read more</Link>
                      {project.links.github
                        ? <a href={project.links.github} target="_blank" rel="noreferrer" data-no-transition>Source code</a>
                        : <Link href="#contact" data-no-transition>Private code · ask for a demo</Link>}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <Link href="/projects/" className="ed-all-link">
              <strong>See all {allProjects.length} projects</strong>
              <span>{publicCode} with public code</span>
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </section>

        </EditableSection>

        <EditableSection label="About & Experience" onEdit={() => openAdminPanel('personal')}>
          <section id="about" className="ed-section" aria-labelledby="ed-about-heading">
            <header className="ed-section__head">
              <h2 id="ed-about-heading" className="ed-section__title">{about.title}</h2>
              <p className="ed-section__intro">{personal.aboutManifesto}</p>
              <p className="ed-section__intro">{personal.bio}</p>
              <p className="ed-section__intro">
                <strong>Languages:</strong> {formatLanguages(portfolioConfig.languages)}
              </p>
            </header>
            <div className="ed-ledger" id="profile">
              <p className="ed-exp-total">
                <strong>{experience}</strong>
                <span>of work experience at {employers} {employers === 1 ? 'company' : 'companies'}{fullTime > 0 && fullTime < total ? `: ${formatDuration(fullTime)} full-time and ${formatDuration(total - fullTime)} in internships.` : '.'}</span>
              </p>
              <div className="ed-exp-list">
                {experiences.map((exp) => {
                  const bullets = exp.achievements?.length
                    ? exp.achievements
                    : Array.isArray(exp.description)
                      ? exp.description
                      : [exp.description]
                  return (
                    <article key={exp.id} className="ed-exp-item">
                      <div className="ed-exp-item__head">
                        <div>
                          <h3>{exp.role}</h3>
                          <p className="ed-exp-item__org">
                            <CompanyName name={exp.company} url={companyLinks[exp.id]} /> · {exp.location}
                          </p>
                        </div>
                        <span className="ed-exp-item__period">
                          {formatExperiencePeriod(exp.period.start, exp.period.end, exp.period.present)} ({formatDuration(countMonths([exp.period]))})
                        </span>
                      </div>
                      <ul className="ed-bullet-list">
                        {bullets.slice(0, 3).map((item, bIdx) => (
                          <li key={bIdx}>{item}</li>
                        ))}
                      </ul>
                      <p className="ed-exp-item__stack">{exp.technologies.join(', ')}</p>
                    </article>
                  )
                })}
              </div>

              <div className="ed-credentials">
                <div>
                  <h3>Education</h3>
                  {education.map((edu) => (
                    <p key={edu.id} className="ed-cred-entry">
                      <strong>{edu.degree}</strong>
                      <span>{edu.institution}</span>
                    </p>
                  ))}
                </div>
                {certifications.length > 0 && (
                  <div>
                    <h3>Certifications</h3>
                    {certifications.map((cert) => (
                      <p key={cert.id} className="ed-cred-entry">
                        <strong>
                          {cert.url ? (
                            <a href={cert.url} target="_blank" rel="noreferrer" data-no-transition>
                              {cert.name} <ArrowUpRight size={12} aria-hidden="true" />
                            </a>
                          ) : (
                            cert.name
                          )}
                        </strong>
                        <span>
                          {cert.issuer}
                          {formatCertificationDates(cert) && ` · ${formatCertificationDates(cert)}`}
                        </span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </EditableSection>

        <EditableSection label="Skills" onEdit={() => openAdminPanel('skills')}>
          <section id="skills" className="ed-section" aria-labelledby="ed-skills-heading">
            <header className="ed-section__head">
              <h2 id="ed-skills-heading" className="ed-section__title">{about.skillsHeading}</h2>
              <p className="ed-section__intro">{about.skillsIntro}</p>
              <p className="ed-section__intro"><Link href="/testing/">How I test, with real examples</Link></p>
            </header>
            <div className="ed-skills">
              {skillColumns.map((column) => (
                <div key={column.label}>
                  <h3>{column.label}</h3>
                  <p className="ed-skills__note">{column.note}</p>
                  <ul>{column.items.map((skill) => <li key={skill.id}><strong>{skill.name}</strong>{skill.usedIn && <span>{skill.usedIn}</span>}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        </EditableSection>

        <EditableSection label="Research" onEdit={() => openAdminPanel('projects')}>
          {research && (
            <section id="research" className="ed-section" aria-labelledby="ed-research-heading">
              <header className="ed-section__head">
                <h2 id="ed-research-heading" className="ed-section__title">{research.title}</h2>
                <p className="ed-section__intro">{research.description}</p>
                <p className="ed-section__intro"><Link href={`/projects/${research.id}`}>How it was tested</Link></p>
              </header>
              <div className="ed-research">
                {research.evidence && <p className="ed-research__finding">{research.evidence}</p>}
                {research.id === 'forex-prediction' && <ForexChart />}
                {research.results && <ResultsTable results={research.results} />}
              </div>
            </section>
          )}
        </EditableSection>

        <EditableSection label="Contact" onEdit={() => openAdminPanel('personal')}>
          <section id="contact" className="ed-contact" aria-labelledby="ed-contact-heading">
            <div className="ed-contact__info">
              <div>
                <h2 id="ed-contact-heading" className="ed-section__title">{about.contactHeading}</h2>
                <p className="ed-section__intro">{about.contactDesc}</p>
              </div>
              <dl className="ed-contact__list">
                <div className="ed-contact__email">
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${personal.email}`} data-no-transition>{personal.email}</a>
                    <button type="button" onClick={copyEmail} aria-label={copied ? 'Email copied' : 'Copy email address'}>
                      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </dd>
                </div>
                {profileLinks.map(({ label, url }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd><a href={url} target="_blank" rel="noreferrer" data-no-transition>{url.replace(/\/$/, '').split('/').pop()} <ArrowUpRight size={14} aria-hidden="true" /></a></dd>
                  </div>
                ))}
                <div><dt>Based in</dt><dd>{personal.location}</dd></div>
              </dl>
            </div>

            <form className="ed-letter" onSubmit={submitContactForm} aria-labelledby="ed-contact-heading">
              <p className="ed-letter__row"><span>To</span><strong>{personal.name}</strong></p>
              <label className="ed-letter__row">
                <span>Name</span>
                <input name="name" type="text" autoComplete="name" maxLength={120} required />
              </label>
              <label className="ed-letter__row">
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="So I can reply" maxLength={254} required />
              </label>
              <label className="ed-letter__row">
                <span>Subject</span>
                <input name="subject" type="text" placeholder="A project, a demo, an idea" maxLength={180} required />
              </label>
              <label className="ed-letter__message">
                <span>Message</span>
                <textarea name="message" rows={5} minLength={10} maxLength={5000} required />
              </label>
              <label className="ed-honeypot" aria-hidden="true">
                <span>Website</span>
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="ed-letter__actions">
                <button type="submit" disabled={status === 'sending'} className="ed-btn-solid">
                  {status === 'sending' && <LoaderCircle size={14} aria-hidden="true" className="is-spinning" />}
                  <span>{status === 'sending' ? 'Sending…' : 'Send message'}</span>
                </button>
                <p className={`ed-letter__status is-${status}`} role="status" aria-live="polite">{statusMessage}</p>
                {mailtoHref && <a href={mailtoHref} className="ed-btn-outline" data-no-transition>Open in my email app</a>}
              </div>
            </form>
          </section>
        </EditableSection>
      </div>
    </div>
  )
}
