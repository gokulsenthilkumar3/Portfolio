'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight, Check, Copy, LoaderCircle } from 'lucide-react'
import { EditableSection } from '@/components/admin/EditableSection'
import { useAdmin } from '@/components/admin/AdminProvider'
import { portfolioConfig } from '@/config/portfolio.config'
import { useContactForm } from '@/lib/hooks/use-contact-form'
import {
  formatCertificationDates,
  formatExperiencePeriod,
  getAvailabilityDisplay,
  getFeaturedProjects,
  getProjectTechnologies,
  getProjectYear,
  groupSkillsByDomain,
  parseEmphasizedHeading,
  type StatMetric,
} from '@/lib/portfolio-helpers'
import type { Project } from '@/lib/types/portfolio'

export function EditorialIndexPortfolio({ displayStats }: { displayStats: StatMetric[] }) {
  const { portfolioData, openAdminPanel } = useAdmin()
  const { personal, about, projects, skills, experiences, education, certifications, extras } = portfolioData
  const { copied, status, statusMessage, copyEmail, backToTop, submitContactForm } = useContactForm(personal.email)

  const [category, setCategory] = useState('selected')
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null)

  const availability = getAvailabilityDisplay(personal.availability)
  const headingParts = parseEmphasizedHeading(personal.heroHeading)
  const canonicalProjects = useMemo(() => projects.filter((p) => p.kind !== 'research'), [projects])
  const researchProject = useMemo(() => projects.find((p) => p.kind === 'research'), [projects])
  const categories = useMemo(
    () => Array.from(new Set(canonicalProjects.map((project) => project.category))),
    [canonicalProjects]
  )
  const visibleProjects = useMemo(
    () =>
      category === 'selected'
        ? getFeaturedProjects(projects)
        : category === 'all'
          ? canonicalProjects
          : canonicalProjects.filter((project) => project.category === category),
    [projects, canonicalProjects, category]
  )
  const skillGroups = useMemo(() => groupSkillsByDomain(skills), [skills])

  return (
    <div className="ed-shell">
      <div className="ed-frame">
        {/* HERO SPLIT */}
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
              <p className="ed-hero__manifesto">{personal.aboutManifesto}</p>

              <div className="ed-hero__actions">
                <span className={`ed-status-pill ${availability.isAvailable ? 'is-live' : ''}`}>
                  <span className="ed-status-pill__dot" aria-hidden="true" />
                  {availability.editorialLabel}
                </span>
                <Link href="#projects" className="ed-link-mono">
                  [01 / EXPLORE INDEX ↓]
                </Link>
              </div>
            </div>

            <aside className="ed-hero__right" aria-label="Engineer dossier">
              <div className="ed-portrait-box">
                <Image
                  src={personal.avatar || '/profile-portrait.png'}
                  alt={`Portrait of ${personal.name}`}
                  fill
                  priority
                  sizes="(max-width: 900px) 90vw, 24vw"
                  className="ed-portrait-box__img"
                />
                <span className="ed-portrait-box__caption">
                  FILE: GOKUL-PORTRAIT.RAW {'//'} {new Date().getFullYear()}
                </span>
              </div>

              <dl className="ed-spec-table">
                <div>
                  <dt>ROLE:</dt>
                  <dd>{personal.title.toUpperCase()}</dd>
                </div>
                <div>
                  <dt>LOC:</dt>
                  <dd>{personal.location.toUpperCase()}</dd>
                </div>
                <div>
                  <dt>FOCUS:</dt>
                  <dd>QUALITY ENGINEERING, FULL-STACK SYSTEMS</dd>
                </div>
              </dl>
            </aside>
          </section>
        </EditableSection>

        {/* 01 / SELECTED WORK (INDEX) */}
        <EditableSection label="Projects" onEdit={() => openAdminPanel('projects')}>
          <section id="projects" className="ed-index-section" aria-labelledby="ed-work-heading">
            <div className="ed-index-head">
              <h2 id="ed-work-heading" className="ed-mono-label">
                01 / SELECTED WORK (INDEX) — [{String(visibleProjects.length).padStart(2, '0')} ENTRIES]
              </h2>
              <div className="ed-filter-pills" role="group" aria-label="Filter projects by category">
                <button
                  type="button"
                  aria-pressed={category === 'selected'}
                  onClick={() => setCategory('selected')}
                >
                  SELECTED
                </button>
                <button
                  type="button"
                  aria-pressed={category === 'all'}
                  onClick={() => setCategory('all')}
                >
                  ALL
                </button>
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="ed-index-list" onMouseLeave={() => setHoveredProject(null)}>
              {visibleProjects.map((project, index) => (
                <article
                  key={project.id}
                  className={`ed-index-row ${hoveredProject?.id === project.id ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredProject(project)}
                  onFocus={() => setHoveredProject(project)}
                >
                  <span className="ed-index-row__num">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="ed-index-row__title">
                    <Link href={`/projects/${project.id}`}>{project.title.toUpperCase()}</Link>
                  </h3>
                  <p className="ed-index-row__desc">{project.description}</p>
                  <span className="ed-index-row__stack">
                    {getProjectTechnologies(project).slice(0, 3).join(' · ')}
                  </span>
                  <span className="ed-index-row__year">{getProjectYear(project)}</span>
                  <Link href={`/projects/${project.id}`} className="ed-index-row__cta">
                    [VIEW CASE STUDY]
                  </Link>

                  {hoveredProject?.id === project.id && project.images[0] && (
                    <div className="ed-hover-preview" aria-hidden="true">
                      <div className="ed-hover-preview__media">
                        <Image
                          src={project.images[0]}
                          alt=""
                          fill
                          sizes="260px"
                        />
                      </div>
                      <p className="ed-hover-preview__caption">
                        PREVIEW: {project.title.toUpperCase()} {'//'}{' '}
                        {(project.mediaType || 'PROJECT').toUpperCase()}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </EditableSection>

        {/* 02 / 03 / 04 THREE-COLUMN PILLARS */}
        <EditableSection label="Skills" onEdit={() => openAdminPanel('skills')}>
          <section id="skills" className="ed-pillars" aria-label="Core engineering capabilities">
            <div className="ed-pillar">
              <p className="ed-mono-label">02 / CORE ENGINEERING</p>
              <p className="ed-pillar__body">
                {[...skillGroups.frontend, ...skillGroups.backend].map((s) => s.name).join(', ')}
              </p>
            </div>
            <div className="ed-pillar">
              <p className="ed-mono-label">03 / QUALITY &amp; INFRA</p>
              <p className="ed-pillar__body">
                {[...skillGroups.testing, ...skillGroups.delivery].map((s) => s.name).join(', ')}
              </p>
            </div>
            <div className="ed-pillar">
              <p className="ed-mono-label">04 / FOCUS AREAS</p>
              <p className="ed-pillar__body">
                {about.subtitle}{' '}
                {researchProject && <>Research: {researchProject.title}. {researchProject.description}</>}
              </p>
            </div>
          </section>
        </EditableSection>

        {/* 05 / BACKGROUND, METRICS & EXPERIENCE LEDGER */}
        <EditableSection label="About & Experience" onEdit={() => openAdminPanel('personal')}>
          <section id="about" className="ed-ledger" aria-labelledby="ed-about-heading">
            <div className="ed-ledger__left">
              <p className="ed-mono-label">05 / PRACTICE &amp; METRICS</p>
              <h2 id="ed-about-heading" className="ed-ledger__title">
                {about.title}
              </h2>
              <p className="ed-ledger__bio">{personal.bio}</p>

              <div className="ed-stats-strip">
                {displayStats.map((stat) => (
                  <div key={stat.label} className="ed-stat-cell">
                    <strong>
                      {stat.value}
                      {stat.suffix}
                    </strong>
                    <span>{stat.label.toUpperCase()}</span>
                  </div>
                ))}
              </div>

              <div className="ed-subblock">
                <p className="ed-mono-label">NOW &amp; NOTES</p>
                <ul className="ed-bullet-list">
                  {extras.now.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="ed-inline-links">
                  <Link href="/now">[NOW]</Link>
                  <Link href="/uses">[USES]</Link>
                  <Link href="/resume">[RESUME]</Link>
                  <Link href="/guestbook">[GUESTBOOK]</Link>
                </div>
              </div>

              <div className="ed-subblock">
                <p className="ed-mono-label">LANGUAGES</p>
                <p className="ed-ledger__small">
                  {portfolioConfig.languages.map((lang) => `${lang.name} (${lang.proficiency})`).join(' · ')}
                </p>
              </div>
            </div>

            <div className="ed-ledger__right" id="profile">
              <p className="ed-mono-label">06 / EXPERIENCE &amp; CREDENTIALS</p>
              <div className="ed-exp-list">
                {experiences.map((exp, idx) => {
                  const bullets = exp.achievements?.length
                    ? exp.achievements
                    : Array.isArray(exp.description)
                      ? exp.description
                      : [exp.description]
                  return (
                    <article key={exp.id} className="ed-exp-item">
                      <div className="ed-exp-item__head">
                        <span className="ed-exp-item__idx">{String(idx + 1).padStart(2, '0')}</span>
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
                      <p className="ed-exp-item__stack">{exp.technologies.join(' · ')}</p>
                    </article>
                  )
                })}
              </div>

              <div className="ed-credentials">
                <div>
                  <p className="ed-mono-label">EDUCATION</p>
                  {education.map((edu) => (
                    <p key={edu.id} className="ed-cred-entry">
                      <strong>{edu.degree}</strong>
                      <span>{edu.institution}</span>
                    </p>
                  ))}
                </div>
                {certifications.length > 0 && (
                  <div>
                    <p className="ed-mono-label">CERTIFICATIONS</p>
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

        {/* 07 / CORRESPONDENCE */}
        <EditableSection label="Contact" onEdit={() => openAdminPanel('personal')}>
          <section id="contact" className="ed-contact" aria-labelledby="ed-contact-heading">
            <div className="ed-contact__info">
              <p className="ed-mono-label">07 / CORRESPONDENCE</p>
              <h2 id="ed-contact-heading" className="ed-ledger__title">
                {about.contactHeading}
              </h2>
              <p className="ed-ledger__bio">{about.contactDesc}</p>

              <div className="ed-direct-email">
                <span className="ed-mono-label">DIRECT ADDRESS</span>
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
                    <span>{copied ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              <div className="ed-social-links">
                {personal.github && (
                  <a href={personal.github} target="_blank" rel="noreferrer" data-no-transition>
                    [GITHUB]
                  </a>
                )}
                {personal.linkedin && (
                  <a href={personal.linkedin} target="_blank" rel="noreferrer" data-no-transition>
                    [LINKEDIN]
                  </a>
                )}
                {personal.twitter && (
                  <a href={personal.twitter} target="_blank" rel="noreferrer" data-no-transition>
                    [X / TWITTER]
                  </a>
                )}
              </div>
            </div>

            <form className="ed-form" onSubmit={submitContactForm}>
              <div className="ed-form__row">
                <label>
                  <span>NAME</span>
                  <input name="name" type="text" autoComplete="name" placeholder="Your name" maxLength={120} required />
                </label>
                <label>
                  <span>EMAIL</span>
                  <input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
                </label>
              </div>
              <label>
                <span>SUBJECT</span>
                <input name="subject" type="text" placeholder="Topic or inquiry" maxLength={180} required />
              </label>
              <label>
                <span>MESSAGE</span>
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
                  <span>{status === 'sending' ? 'DISPATCHING...' : '[SEND MESSAGE]'}</span>
                </button>
                <p className={`ed-form__status is-${status}`} role="status" aria-live="polite">
                  {statusMessage}
                </p>
              </div>
            </form>
          </section>

          <footer className="ed-colophon">
            <span>
              {personal.name.toUpperCase()} © {new Date().getFullYear()} · INDEX EDITION
            </span>
            <button type="button" onClick={backToTop} className="ed-btn-outline">
              [↑ BACK TO TOP]
            </button>
          </footer>
        </EditableSection>
      </div>
    </div>
  )
}
