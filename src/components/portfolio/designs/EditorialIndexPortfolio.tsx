'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight, Check, Copy, LoaderCircle } from 'lucide-react'
import { EditableSection } from '@/components/admin/EditableSection'
import { useAdmin } from '@/components/admin/AdminProvider'
import { ResultsTable } from '@/components/portfolio/ResultsTable'
import { portfolioConfig } from '@/config/portfolio.config'
import { useContactForm } from '@/lib/hooks/use-contact-form'
import {
  formatCertificationDates,
  formatExperiencePeriod,
  getAvailabilityDisplay,
  getFeaturedProjects,
  getProjectTechnologies,
  getProjectYear,
  parseEmphasizedHeading,
} from '@/lib/portfolio-helpers'

export function EditorialIndexPortfolio() {
  const { portfolioData, openAdminPanel } = useAdmin()
  const { personal, about, projects, skills, experiences, education, certifications, extras } = portfolioData
  const { copied, status, statusMessage, copyEmail, backToTop, submitContactForm } = useContactForm(personal.email)
  const [category, setCategory] = useState('all')

  const availability = getAvailabilityDisplay(personal.availability)
  const headingParts = parseEmphasizedHeading(personal.heroHeading)
  const selected = useMemo(() => getFeaturedProjects(projects), [projects])
  const allProjects = useMemo(() => projects.filter((project) => project.kind !== 'research'), [projects])
  const research = projects.find((project) => project.kind === 'research')
  const categories = Array.from(new Set(allProjects.map((project) => project.category)))
  const listed = category === 'all' ? allProjects : allProjects.filter((project) => project.category === category)
  const { learning } = extras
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
                {currentJob && <div><dt>At</dt><dd>{currentJob.company}</dd></div>}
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
              {selected.map((project, index) => (
                <article key={project.id} className="ed-feature">
                  {project.mediaType !== 'concept' && project.images[0] && (
                    <Link href={`/projects/${project.id}`} className="ed-feature__shot" tabIndex={-1} aria-hidden="true">
                      <Image src={project.images[0]} alt="" width={1600} height={1000} sizes={index === 0 ? '(max-width: 960px) 92vw, 760px' : '(max-width: 960px) 92vw, 580px'} />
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
            {selected.some((project) => project.mediaType === 'screenshot') && <p className="ed-features__note">The screens are the real apps, filled with sample data.</p>}

            <details className="ed-archive">
              <summary>All {allProjects.length} projects</summary>
              <div className="ed-filter-pills" role="group" aria-label="Filter projects by category">
                {['all', ...categories].map((item) => (
                  <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item === 'ai' ? 'AI' : item === 'fullstack' ? 'full-stack' : item}</button>
                ))}
              </div>
              <ul className="ed-archive__list">
                {listed.map((project) => (
                  <li key={project.id} className="ed-archive__row">
                    <h3><Link href={`/projects/${project.id}`}>{project.title}</Link></h3>
                    <p>{project.description}</p>
                    <span>{project.links.github ? 'Public code' : 'Private code'}</span>
                  </li>
                ))}
              </ul>
            </details>
          </section>

        </EditableSection>

        <EditableSection label="About & Experience" onEdit={() => openAdminPanel('personal')}>
          <section id="about" className="ed-section" aria-labelledby="ed-about-heading">
            <header className="ed-section__head">
              <h2 id="ed-about-heading" className="ed-section__title">{about.title}</h2>
              <p className="ed-section__intro">{personal.aboutManifesto}</p>
              <p className="ed-section__intro">{personal.bio}</p>
              <p className="ed-section__intro">
                <strong>Languages:</strong> {portfolioConfig.languages.map((lang) => `${lang.name} (${lang.proficiency.toLowerCase()})`).join(', ')}
              </p>
            </header>
            <div className="ed-ledger" id="profile">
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
                            {exp.company} · {exp.location}
                          </p>
                        </div>
                        <span className="ed-exp-item__period">
                          {formatExperiencePeriod(exp.period.start, exp.period.end, exp.period.present)}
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
            </header>
            <div className="ed-skills">
              {skillColumns.map((column) => (
                <div key={column.label}>
                  <h3>{column.label}</h3>
                  <p className="ed-skills__note">{column.note}</p>
                  <ul>{column.items.map((skill) => <li key={skill.id}>{skill.name}</li>)}</ul>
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
                {research.results && <ResultsTable results={research.results} />}
              </div>
            </section>
          )}
        </EditableSection>

        {learning.stages.length > 0 && (
          <EditableSection label="Career plan" onEdit={() => openAdminPanel('extras')}>
            <section id="career-plan" className="ed-section" aria-labelledby="ed-plan-heading">
              <header className="ed-section__head">
                <h2 id="ed-plan-heading" className="ed-section__title">Career plan.</h2>
                <p className="ed-section__intro">{learning.intro}</p>
              </header>
              <ol className="ed-stages">
                {learning.stages.map((stage) => (
                  <li key={stage.period}>
                    <p className="ed-stages__period">{stage.period}</p>
                    <div>
                      <h3>{stage.title}</h3>
                      <p>{stage.topics.join(', ')}.</p>
                      <p><strong>Goal:</strong> {stage.outcome}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </EditableSection>
        )}

        <EditableSection label="Contact" onEdit={() => openAdminPanel('personal')}>
          <section id="contact" className="ed-contact" aria-labelledby="ed-contact-heading">
            <div className="ed-contact__info">
              <h2 id="ed-contact-heading" className="ed-section__title">
                {about.contactHeading}
              </h2>
              <p className="ed-section__intro">{about.contactDesc}</p>

              <div className="ed-direct-email">
                                <div className="ed-direct-email__row">
                  <a href={`mailto:${personal.email}`} data-no-transition>
                    {personal.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={copied ? 'Email copied' : 'Copy email address'}
                    className="ed-btn-outline"
                  >
                    {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="ed-social-links">
                {personal.github && (
                  <a href={personal.github} target="_blank" rel="noreferrer" data-no-transition>
                    GitHub
                  </a>
                )}
                {personal.linkedin && (
                  <a href={personal.linkedin} target="_blank" rel="noreferrer" data-no-transition>
                    LinkedIn
                  </a>
                )}
                {personal.twitter && (
                  <a href={personal.twitter} target="_blank" rel="noreferrer" data-no-transition>
                    X / Twitter
                  </a>
                )}
              </div>
            </div>

            <form className="ed-form" onSubmit={submitContactForm}>
              <div className="ed-form__row">
                <label>
                  <span>Name</span>
                  <input name="name" type="text" autoComplete="name" placeholder="Your name" maxLength={120} required />
                </label>
                <label>
                  <span>Email</span>
                  <input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
                </label>
              </div>
              <label>
                <span>Subject</span>
                <input name="subject" type="text" placeholder="Topic or inquiry" maxLength={180} required />
              </label>
              <label>
                <span>Message</span>
                <textarea
                  name="message"
                  rows={4}
                  placeholder="Write a note..."
                  minLength={10}
                  maxLength={5000}
                  required
                />
              </label>
              <label className="ed-honeypot" aria-hidden="true">
                <span>Website</span>
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="ed-form__actions">
                <button type="submit" disabled={status === 'sending'} className="ed-btn-solid">
                  {status === 'sending' && <LoaderCircle size={13} aria-hidden="true" className="is-spinning" />}
                  <span>{status === 'sending' ? 'Sending…' : 'Send message'}</span>
                </button>
                <p className={`ed-form__status is-${status}`} role="status" aria-live="polite">
                  {statusMessage}
                </p>
              </div>
            </form>
          </section>

          <footer className="ed-colophon">
            <span>
              {personal.name} © {new Date().getFullYear()}
            </span>
            <button type="button" onClick={backToTop} className="ed-btn-outline">
              Back to top
            </button>
          </footer>
        </EditableSection>
      </div>
    </div>
  )
}
