'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  LoaderCircle,
  Search,
  Send,
  Terminal,
} from 'lucide-react'
import { EditableSection } from '@/components/admin/EditableSection'
import { useAdmin } from '@/components/admin/AdminProvider'
import { portfolioConfig } from '@/config/portfolio.config'
import { useContactForm } from '@/lib/hooks/use-contact-form'
import {
  formatExperiencePeriod,
  getAvailabilityDisplay,
  getProjectTechnologies,
  getProjectYear,
  type StatMetric,
} from '@/lib/portfolio-helpers'
import type { Project, Skill } from '@/lib/types/portfolio'

type SkillFilter = 'all' | 'testing' | 'frontend' | 'backend' | 'delivery'

const SKILL_FILTERS: Array<{ key: SkillFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'testing', label: 'Testing & QA' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'delivery', label: 'DevOps & Tools' },
]

function matchesSkillFilter(skill: Skill, filter: SkillFilter) {
  if (filter === 'all') return true
  if (filter === 'delivery') return ['devops', 'tools', 'design', 'soft-skills'].includes(skill.category)
  return skill.category === filter
}

function visibleSkillColor(color?: string): string {
  if (!color) return '#6366f1'
  const normalized = color.toLowerCase()
  if (normalized === '#000000' || normalized === '#000') return '#e2e8f0'
  if (normalized === '#17202c') return '#4ade80'
  return color
}

function BentoVisual({ project, index }: { project: Project; index: number }) {
  const variant = index % 4
  const cover = project.images?.[0]

  return (
    <div className={`sg-bento-visual sg-bento-visual--${variant}`} aria-hidden="true">
      {cover && (
        <Image
          src={cover}
          alt=""
          fill
          sizes="(max-width: 900px) 90vw, 28vw"
          className="sg-bento-visual__img"
        />
      )}
      <div className="sg-bento-visual__overlay" />
      {variant === 0 && (
        <svg viewBox="0 0 240 120" className="sg-bento-visual__svg">
          <path d="M10 92 L48 76 L86 82 L124 46 L164 56 L202 24 L232 32" fill="none" stroke="rgba(129,140,248,0.85)" strokeWidth="2" />
          <path d="M10 92 L48 76 L86 82 L124 46 L164 56 L202 24 L232 32 L232 115 L10 115 Z" fill="rgba(99,102,241,0.16)" />
        </svg>
      )}
      {variant === 1 && (
        <div className="sg-bento-nodes">
          <span>{project.category}</span>
          <span>{getProjectTechnologies(project)[0] || 'Core'}</span>
          <span>{project.status === 'planned' ? 'RFC' : 'Module'}</span>
        </div>
      )}
      {variant === 2 && (
        <svg viewBox="0 0 180 100" className="sg-bento-visual__svg">
          <path d="M12 78 L46 66 L78 52 L112 58 L142 30 L170 20" fill="none" stroke="rgba(99,102,241,0.9)" strokeWidth="2" />
          <circle cx="142" cy="30" r="4" fill="#818cf8" />
          <circle cx="170" cy="20" r="4" fill="#a5b4fc" />
        </svg>
      )}
      {variant === 3 && (
        <div className="sg-bento-terminal">
          <div className="sg-bento-terminal__dots">
            <span />
            <span />
            <span />
          </div>
          <code>
            $ {project.id} --check<br />
            status: {project.status || 'active'}
          </code>
        </div>
      )}
    </div>
  )
}

export function SystemsGridPortfolio({ displayStats }: { displayStats: StatMetric[] }) {
  const { portfolioData, openAdminPanel } = useAdmin()
  const { personal, about, projects, skills, experiences, education, certifications, extras } = portfolioData
  const { copied, status, statusMessage, copyEmail, backToTop, submitContactForm } = useContactForm(personal.email)

  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all')

  const availability = getAvailabilityDisplay(personal.availability)
  const canonicalProjects = useMemo(() => projects.filter((p) => p.kind !== 'research'), [projects])
  const researchProject = useMemo(() => projects.find((p) => p.kind === 'research'), [projects])
  const categories = useMemo(
    () => Array.from(new Set(canonicalProjects.map((project) => project.category))),
    [canonicalProjects]
  )

  const featuredTop = useMemo(() => canonicalProjects.slice(0, 4), [canonicalProjects])
  const isFiltering = category !== 'all' || query.trim().length > 0 || showAllProjects
  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    return canonicalProjects.filter((project) => {
      const catOk = category === 'all' || project.category === category
      const textOk =
        !q ||
        [project.title, project.description, ...getProjectTechnologies(project)]
          .join(' ')
          .toLowerCase()
          .includes(q)
      return catOk && textOk
    })
  }, [canonicalProjects, category, query])

  const filteredSkills = useMemo(
    () => skills.filter((skill) => matchesSkillFilter(skill, skillFilter)),
    [skills, skillFilter]
  )

  const heroStackPills = useMemo(() => skills.slice(0, 7), [skills])

  return (
    <div className="sg-shell">
      <div className="sg-grid-backdrop" aria-hidden="true" />

      {/* HERO */}
      <EditableSection label="Hero" onEdit={() => openAdminPanel('personal')}>
        <section id="home" className="sg-hero" aria-labelledby="sg-hero-title">
          <div className="sg-hero__badge-row">
            <span className="sg-pill-status">
              <span className={`sg-status-dot ${availability.isAvailable ? 'is-live' : ''}`} aria-hidden="true" />
              {availability.heroLabel}
            </span>
            <span className="sg-meta-chip">{personal.location}</span>
          </div>

          <h1 id="sg-hero-title" className="sg-hero__title">
            {personal.name}
          </h1>
          <p className="sg-hero__lead">
            {personal.title} — {personal.tagline}
          </p>
          <p className="sg-hero__sub">{personal.aboutManifesto}</p>

          <div className="sg-hero__ctas">
            <Link href="#projects" className="sg-btn sg-btn--primary">
              <span>View Projects</span>
              <ArrowDown size={15} aria-hidden="true" />
            </Link>
            <Link
              href={canonicalProjects[0] ? `/projects/${canonicalProjects[0].id}` : '#projects'}
              className="sg-btn sg-btn--ghost"
            >
              Read Case Studies
            </Link>
          </div>

          <div className="sg-stack-strip" aria-label="Primary engineering stack">
            {heroStackPills.map((skill) => (
              <a
                key={skill.id}
                href="#skills"
                className="sg-stack-pill"
                onClick={() => {
                  if (skill.category === 'testing') setSkillFilter('testing')
                  else if (skill.category === 'frontend') setSkillFilter('frontend')
                  else if (skill.category === 'backend') setSkillFilter('backend')
                  else setSkillFilter('delivery')
                }}
              >
                <span
                  className="sg-stack-pill__dot"
                  style={{ backgroundColor: visibleSkillColor(skill.color) }}
                  aria-hidden="true"
                />
                <span>{skill.name}</span>
              </a>
            ))}
          </div>
        </section>
      </EditableSection>

      {/* FEATURED WORK BENTO */}
      <EditableSection label="Projects" onEdit={() => openAdminPanel('projects')}>
        <section id="projects" className="sg-section" aria-labelledby="sg-work-label">
          <div className="sg-section__top">
            <div>
              <p id="sg-work-label" className="sg-kicker">
                FEATURED WORK
              </p>
              <h2 className="sg-section__title">{about.projectsHeading}</h2>
            </div>
            <button
              type="button"
              className="sg-btn sg-btn--ghost sg-btn--sm"
              onClick={() => setShowAllProjects((prev) => !prev)}
            >
              {isFiltering ? 'Show Bento View' : `Browse all ${canonicalProjects.length} projects`}
            </button>
          </div>

          {!isFiltering ? (
            <>
              <div className="sg-bento-grid">
                {featuredTop.map((project, index) => (
                  <article
                    key={project.id}
                    className={`sg-bento-card sg-bento-card--slot-${index}`}
                  >
                    <div className="sg-bento-card__body">
                      <div className="sg-bento-card__head">
                        <h3>
                          <Link href={`/projects/${project.id}`}>{project.title}</Link>
                        </h3>
                        <span className="sg-year-tag">{getProjectYear(project)}</span>
                      </div>
                      <p className="sg-bento-card__desc">{project.description}</p>
                      <div className="sg-bento-card__meta">
                        <span className="sg-bento-card__stack">
                          {getProjectTechnologies(project).slice(0, 4).join(' · ')}
                        </span>
                        <div className="sg-bento-card__chips">
                          <span className="sg-metric-pill">
                            {project.status === 'planned' ? 'Research RFC' : project.mediaType || project.category}
                          </span>
                          <Link href={`/projects/${project.id}`} className="sg-case-link">
                            Case study <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                    <BentoVisual project={project} index={index} />
                  </article>
                ))}
              </div>

              {canonicalProjects.length > 4 && (
                <div className="sg-subgrid">
                  {canonicalProjects.slice(4).map((project) => (
                    <article key={project.id} className="sg-compact-card">
                      <div className="sg-compact-card__top">
                        <span className="sg-compact-card__cat">
                          {project.category} · {getProjectYear(project)}
                        </span>
                        {project.links.github && (
                          <a
                            href={project.links.github}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} repository`}
                            data-no-transition
                          >
                            <Github size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                      <h3>
                        <Link href={`/projects/${project.id}`}>{project.title}</Link>
                      </h3>
                      <p>{project.description}</p>
                      <div className="sg-compact-card__foot">
                        <span>{getProjectTechnologies(project).slice(0, 3).join(' · ')}</span>
                        <Link href={`/projects/${project.id}`} className="sg-case-link">
                          Inspect <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="sg-archive-view">
              <div className="sg-filter-bar">
                <label className="sg-search-box">
                  <Search size={14} aria-hidden="true" />
                  <span className="sr-only">Search projects</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Filter projects by name or stack..."
                  />
                </label>
                <div className="sg-cat-pills" role="group" aria-label="Filter by category">
                  <button
                    type="button"
                    aria-pressed={category === 'all'}
                    onClick={() => setCategory('all')}
                  >
                    All
                  </button>
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={category === item}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sg-subgrid">
                {filteredProjects.map((project) => (
                  <article key={project.id} className="sg-compact-card">
                    {project.images[0] && (
                      <div className="sg-compact-card__thumb">
                        <Image
                          src={project.images[0]}
                          alt={`${project.title} preview`}
                          fill
                          sizes="(max-width: 900px) 90vw, 30vw"
                        />
                      </div>
                    )}
                    <div className="sg-compact-card__top">
                      <span className="sg-compact-card__cat">
                        {project.category} · {project.status || 'active'}
                      </span>
                      {project.links.github && (
                        <a
                          href={project.links.github}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${project.title} repository`}
                          data-no-transition
                        >
                          <Github size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <h3>
                      <Link href={`/projects/${project.id}`}>{project.title}</Link>
                    </h3>
                    <p>{project.description}</p>
                    <div className="sg-compact-card__foot">
                      <span>{getProjectTechnologies(project).slice(0, 4).join(' · ')}</span>
                      <Link href={`/projects/${project.id}`} className="sg-case-link">
                        Case study <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
              {filteredProjects.length === 0 && (
                <p className="sg-empty">No matching projects. Clear the filter or search term.</p>
              )}
            </div>
          )}

          {researchProject && (
            <div className="sg-research-banner">
              <div>
                <span className="sg-kicker">RESEARCH ARCHIVE</span>
                <p>{researchProject.title} — {researchProject.description}</p>
              </div>
              {researchProject.links.github && (
                <a
                  href={researchProject.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="sg-btn sg-btn--ghost sg-btn--sm"
                  data-no-transition
                >
                  View Archive <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </section>
      </EditableSection>

      {/* ENGINEERING IMPACT */}
      <section className="sg-section" aria-labelledby="sg-impact-label">
        <p id="sg-impact-label" className="sg-kicker">
          ENGINEERING IMPACT
        </p>
        <div className="sg-impact-grid">
          {displayStats.map((stat) => (
            <div key={stat.label} className="sg-impact-card">
              <strong className="sg-impact-card__value">
                {stat.value}
                {stat.suffix || (stat.label === 'Years Experience' || stat.label === 'Quality Practices' ? '+' : '')}
              </strong>
              <span className="sg-impact-card__label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT + EXPERIENCE + CREDENTIALS */}
      <EditableSection label="About & Experience" onEdit={() => openAdminPanel('personal')}>
        <section id="about" className="sg-section" aria-labelledby="sg-about-title">
          <p className="sg-kicker">ABOUT &amp; EXPERIENCE</p>
          <h2 id="sg-about-title" className="sg-section__title">
            {about.title}
          </h2>
          <p className="sg-section__intro">{about.subtitle}</p>

          <div className="sg-about-bento">
            <div className="sg-panel sg-panel--experience" id="profile">
              <div className="sg-panel__header">
                <Terminal size={15} aria-hidden="true" />
                <h3>Experience Timeline</h3>
              </div>
              <div className="sg-timeline">
                {experiences.map((exp) => {
                  const bullets = exp.achievements?.length
                    ? exp.achievements
                    : Array.isArray(exp.description)
                      ? exp.description
                      : [exp.description]
                  return (
                    <article key={exp.id} className="sg-timeline-item">
                      <div className="sg-timeline-item__top">
                        <div>
                          <h4>{exp.role}</h4>
                          <p className="sg-timeline-item__company">
                            {exp.company} · {exp.location}
                          </p>
                        </div>
                        <span className="sg-timeline-item__period">
                          {formatExperiencePeriod(exp.period.start, exp.period.end, exp.period.present)}
                        </span>
                      </div>
                      <ul className="sg-timeline-item__bullets">
                        {bullets.slice(0, 3).map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                      <div className="sg-tag-row">
                        {exp.technologies.map((tech) => (
                          <span key={tech} className="sg-tag">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>

            <aside className="sg-panel sg-panel--profile">
              <div className="sg-portrait-card">
                <div className="sg-portrait-card__img">
                  <Image
                    src={personal.avatar || '/profile-portrait.png'}
                    alt={`Portrait of ${personal.name}`}
                    fill
                    sizes="(max-width: 900px) 90vw, 24vw"
                  />
                </div>
                <div className="sg-portrait-card__meta">
                  <strong>{personal.name}</strong>
                  <span>{personal.location}</span>
                </div>
              </div>

              <p className="sg-bio">{personal.bio}</p>

              <div className="sg-cred-block">
                <p className="sg-kicker">EDUCATION</p>
                {education.map((edu) => (
                  <div key={edu.id} className="sg-cred-row">
                    <GraduationCap size={15} aria-hidden="true" />
                    <div>
                      <strong>{edu.degree}</strong>
                      <span>{edu.institution}</span>
                    </div>
                  </div>
                ))}
              </div>

              {certifications.length > 0 && (
                <div className="sg-cred-block">
                  <p className="sg-kicker">CERTIFICATIONS</p>
                  {certifications.map((cert) => (
                    <div key={cert.id} className="sg-cred-row">
                      <Award size={15} aria-hidden="true" />
                      <div>
                        <strong>
                          {cert.url ? (
                            <a href={cert.url} target="_blank" rel="noreferrer" data-no-transition>
                              {cert.name}
                            </a>
                          ) : (
                            cert.name
                          )}
                        </strong>
                        <span>
                          {cert.issuer}
                          {cert.issued ? ` · ${cert.issued}` : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="sg-cred-block">
                <p className="sg-kicker">LANGUAGES &amp; NOTES</p>
                <p className="sg-lang-line">
                  {portfolioConfig.languages.map((lang) => `${lang.name} (${lang.proficiency.split(' ')[0]})`).join(' · ')}
                </p>
                <div className="sg-inline-links">
                  <Link href="/now">Now</Link>
                  <Link href="/uses">Uses</Link>
                  <Link href="/guestbook">Guestbook</Link>
                  <Link href="/resume">Resume</Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </EditableSection>

      {/* SKILLS MATRIX */}
      <EditableSection label="Skills" onEdit={() => openAdminPanel('skills')}>
        <section id="skills" className="sg-section" aria-labelledby="sg-skills-title">
          <div className="sg-section__top">
            <div>
              <p className="sg-kicker">CAPABILITIES</p>
              <h2 id="sg-skills-title" className="sg-section__title">
                {about.skillsHeading}
              </h2>
              <p className="sg-section__intro">{about.skillsIntro}</p>
            </div>
            <div className="sg-cat-pills" role="group" aria-label="Filter skills by category">
              {SKILL_FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={skillFilter === item.key}
                  onClick={() => setSkillFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sg-skills-grid">
            {filteredSkills.map((skill) => (
              <div key={skill.id} className="sg-skill-card">
                <div className="sg-skill-card__top">
                  <span className="sg-skill-card__name">
                    <span
                      className="sg-stack-pill__dot"
                      style={{ backgroundColor: visibleSkillColor(skill.color) }}
                      aria-hidden="true"
                    />
                    {skill.name}
                  </span>
                  <span className="sg-skill-card__cat">{skill.category}</span>
                </div>
                <div className="sg-skill-meter" aria-label={`Proficiency ${skill.proficiency} of 5`}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <span key={level} className={level <= skill.proficiency ? 'is-filled' : ''} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </EditableSection>

      {/* CONTACT */}
      <EditableSection label="Contact" onEdit={() => openAdminPanel('personal')}>
        <section id="contact" className="sg-section" aria-labelledby="sg-contact-title">
          <div className="sg-contact-shell">
            <div className="sg-contact-shell__info">
              <p className="sg-kicker">GET IN TOUCH</p>
              <h2 id="sg-contact-title" className="sg-section__title">
                {about.contactHeading}
              </h2>
              <p className="sg-section__intro">{about.contactDesc}</p>

              <div className="sg-direct-box">
                <span className="sg-kicker">DIRECT EMAIL</span>
                <div className="sg-direct-box__row">
                  <a href={`mailto:${personal.email}`} data-no-transition>
                    {personal.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={copied ? 'Email copied' : 'Copy email address'}
                    className="sg-btn sg-btn--ghost sg-btn--sm"
                  >
                    {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="sg-social-row">
                {personal.github && (
                  <a href={personal.github} target="_blank" rel="noreferrer" data-no-transition>
                    <Github size={15} aria-hidden="true" /> GitHub
                  </a>
                )}
                {personal.linkedin && (
                  <a href={personal.linkedin} target="_blank" rel="noreferrer" data-no-transition>
                    <Linkedin size={15} aria-hidden="true" /> LinkedIn
                  </a>
                )}
                {personal.twitter && (
                  <a href={personal.twitter} target="_blank" rel="noreferrer" data-no-transition>
                    X / Twitter
                  </a>
                )}
              </div>

              {extras.schedulingUrl && (
                <a
                  href={extras.schedulingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sg-btn sg-btn--ghost sg-btn--sm"
                  data-no-transition
                >
                  Schedule a conversation <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            <form className="sg-form" onSubmit={submitContactForm}>
              <div className="sg-form__grid">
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
                <input name="subject" type="text" placeholder="What would you like to talk about?" maxLength={180} required />
              </label>
              <label>
                <span>Message</span>
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Share some context..."
                  minLength={10}
                  maxLength={5000}
                  required
                />
              </label>
              <label className="sg-honeypot" aria-hidden="true">
                <span>Website</span>
                <input name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="sg-form__actions">
                <button type="submit" disabled={status === 'sending'} className="sg-btn sg-btn--primary">
                  {status === 'sending' ? (
                    <LoaderCircle size={15} aria-hidden="true" className="is-spinning" />
                  ) : (
                    <Send size={15} aria-hidden="true" />
                  )}
                  <span>{status === 'sending' ? 'Sending...' : 'Send message'}</span>
                </button>
                <p className={`sg-form__status is-${status}`} role="status" aria-live="polite">
                  {statusMessage}
                </p>
              </div>
            </form>
          </div>

          <div className="sg-bottom-bar">
            <span>
              {personal.name} © {new Date().getFullYear()}
            </span>
            <button type="button" onClick={backToTop} className="sg-btn sg-btn--ghost sg-btn--sm">
              Back to top <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </section>
      </EditableSection>
    </div>
  )
}
