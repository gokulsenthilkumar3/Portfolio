'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Project } from '@/lib/types/portfolio'
import { getFeaturedProjects, getProjectTechnologies } from '@/lib/portfolio-helpers'
import { ProjectsGallery } from './ProjectsGallery'
import { SectionHeading } from './SectionHeading'

type Mode = 'selected' | 'all' | 'tour'

export function ProjectBrowser(props: { projects: Project[]; heading: string; intro: string }) {
  const [mode, setMode] = useState<Mode>('selected')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const projects = props.projects.filter(p => p.kind !== 'research')
  const research = props.projects.find(p => p.kind === 'research')
  const filtered = projects.filter(p => (category === 'all' || p.category === category) && [p.title, p.description, ...getProjectTechnologies(p)].join(' ').toLowerCase().includes(query.toLowerCase()))
  const shown = mode === 'all' ? filtered : getFeaturedProjects(props.projects)
  const modes: Array<[Mode, string]> = [['selected', 'Selected'], ['all', `All ${projects.length} projects`], ['tour', 'Tour']]

  const controls = <div className="project-browser__modes" role="group" aria-label="Project view">
    {modes.map(([key, label]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}
  </div>

  if (mode === 'tour') return <ProjectsGallery {...props} controls={controls} />

  return <section id="projects" className="portfolio-section project-browser" aria-labelledby="projects-title">
    <SectionHeading id="projects-title" index="02" eyebrow="Work" title={props.heading} description={props.intro} />
    {controls}
    {mode === 'all' && <>
      <div className="project-browser__filters browse-controls">
        <label>Search projects<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Title, stack or keyword" /></label>
        <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{Array.from(new Set(projects.map(p => p.category))).map(c => <option key={c}>{c}</option>)}</select></label>
      </div>
      <p role="status">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</p>
    </>}
    <div className={mode === 'selected' ? 'content-grid content-grid--selected' : 'content-grid'}>{shown.map(p => <article className="content-card" key={p.id}>
      {p.images[0] && <Image src={p.images[0]} width={960} height={540} sizes={mode === 'selected' ? '(max-width: 900px) 100vw, 45vw' : '(max-width: 720px) 100vw, 33vw'} alt={p.title + ' — ' + (p.mediaType || 'project image')} />}
      <small>{p.mediaType === 'concept' ? 'Concept artwork' : p.mediaType === 'prototype' ? 'Prototype screen' : p.mediaType === 'screenshot' ? 'Product screen' : p.category} · {p.status === 'planned' ? 'Research' : p.status === 'completed' ? 'Completed' : 'In progress'}</small>
      <h3><Link href={'/projects/' + p.id}>{p.title}</Link></h3><p>{p.description}</p>
      {p.evidence && <p>{p.evidence}</p>}<p>{getProjectTechnologies(p).join(' · ')}</p>
      <p>{p.links.github ? <a href={p.links.github} target="_blank" rel="noreferrer" data-no-transition>Source code</a> : <a href="#contact">Private code · ask for a demo</a>}</p>
    </article>)}</div>
    {!shown.length && <p>No projects match. Try a different keyword or category.</p>}
    {research && <p className="project-browser__research"><strong>Research:</strong> {research.title}. {research.description}</p>}
  </section>
}
