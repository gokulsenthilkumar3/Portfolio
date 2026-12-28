'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react'
import { useAdmin } from '../AdminProvider'

import type { Project } from '@/lib/types/portfolio'

const BLANK_PROJECT: Project = {
  id: '',
  kind: 'project',
  title: '',
  description: '',
  tech: [],
  images: [],
  links: { live: '', github: '' },
  featured: false,
  category: 'web',
  tags: [],
  date: new Date().toISOString().split('T')[0],
  status: 'in-progress',
}

export function ProjectEditor() {
  const { portfolioData, updateSection } = useAdmin()
  const projects = (portfolioData.projects as Project[]) || []
  const [editing, setEditing] = useState<Project | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const save = async (updated: Project[]) => {
    await updateSection('projects', updated)
  }

  const handleAdd = () => {
    const newProject = { ...BLANK_PROJECT, id: Date.now().toString() }
    setEditing(newProject)
  }

  const handleSaveProject = async (project: Project) => {
    const exists = projects.some(p => p.id === project.id)
    const updated = exists
      ? projects.map(p => p.id === project.id ? project : p)
      : [...projects, project]
    await save(updated)
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return
    await save(projects.filter(p => p.id !== id))
  }

  const handleToggleFeatured = async (id: string) => {
    const updated = projects.map(p => p.id === id ? { ...p, featured: !p.featured } : p)
    await save(updated)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">{projects.length} projects</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          type="button"
          title="Add new project"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30"
        >
          <Plus size={12} />
          Add Project
        </motion.button>
      </div>

      {/* Project list */}
      <div className="space-y-2">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            layout
            className="rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.07]"
          >
            <div
              className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-white/4 transition-colors"
              onClick={() => setExpanded(expanded === project.id ? null : project.id)}
            >
              {/* Image preview */}
              {project.images?.[0] ? (
                // Admin previews may be local or user-supplied remote URLs.
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={project.images[0]} alt="" className="w-8 h-8 rounded object-cover flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded bg-white/5 flex-shrink-0" />
              )}
              
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{project.title || 'Untitled Project'}</p>
                <p className="text-[10px] text-gray-500">{project.category} · {project.status}</p>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setEditing(project) }}
                  title="Edit project"
                  aria-label="Edit project"
                  className="p-1 rounded hover:bg-blue-500/20 text-gray-500 hover:text-blue-400 transition-colors"
                >
                  <Pencil size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(project.id) }}
                  title="Delete project"
                  aria-label="Delete project"
                  className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={11} />
                </button>
                {expanded === project.id ? <ChevronUp size={11} className="text-gray-600" /> : <ChevronDown size={11} className="text-gray-600" />}
              </div>
            </div>

            <AnimatePresence>
              {expanded === project.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 text-[11px] text-gray-500 space-y-1 border-t border-white/5 pt-2">
                    <p className="line-clamp-2">{project.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {(project.tech || project.technologies || []).slice(0, 4).map((t: string) => (
                        <span key={t} className="px-1.5 py-0.5 rounded bg-white/5 text-gray-400">{t}</span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleToggleFeatured(project.id)}
                        className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                          project.featured
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-white/5 text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        {project.featured ? '⭐ Featured' : 'Mark Featured'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Project Form Modal */}
      <AnimatePresence>
        {editing && (
          <ProjectForm
            project={editing}
            onSave={handleSaveProject}
            onCancel={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function ProjectForm({
  project,
  onSave,
  onCancel,
}: {
  project: Project
  onSave: (p: Project) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({ ...project })

  const handleTechChange = (value: string) => {
    const technologies = value.split(',').map(t => t.trim()).filter(Boolean)
    setForm(prev => ({ ...prev, tech: technologies, technologies }))
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backdropFilter: 'blur(10px)', background: 'rgba(0,0,0,0.7)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-[440px] max-w-[95vw] max-h-[85vh] overflow-y-auto rounded-2xl p-5 space-y-4 bg-[#0a0f1e]/98 border border-blue-500/20 shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            {project.id ? 'Edit Project' : 'New Project'}
          </h3>
          <button type="button" onClick={onCancel} title="Cancel" aria-label="Cancel" className="flex min-h-11 min-w-11 items-center justify-center rounded text-gray-500 hover:text-gray-300">
            <X size={14} />
          </button>
        </div>

        <div className="grid gap-3">
          {([
            { key: 'title', label: 'Project Title', textarea: false },
            { key: 'description', label: 'Description', textarea: true },
            { key: 'problem', label: 'Why this exists', textarea: true },
            { key: 'responsibility', label: 'My contribution', textarea: true },
            { key: 'evidence', label: 'What is implemented today', textarea: true },
            { key: 'nextSteps', label: 'What remains to do', textarea: true },
            { key: 'mediaCaption', label: 'Image caption', textarea: true },
            { key: 'sourceReviewedAt', label: 'Last updated (month and year)', textarea: false },
          ] as const).map(f => (
            <div key={f.key}>
              <label htmlFor={`proj-${f.key}`} className="block text-[11px] text-gray-400 mb-1">{f.label}</label>
              {f.textarea ? (
                <textarea
                  id={`proj-${f.key}`}
                  value={form[f.key] || ''}
                  placeholder={f.label}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none resize-none"
                />
              ) : (
                <input
                  id={`proj-${f.key}`}
                  value={form[f.key] || ''}
                  placeholder={f.label}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
                />
              )}
            </div>
          ))}

          <div>
            <label htmlFor="proj-stage" className="block text-[11px] text-gray-400 mb-1">Stage shown to visitors (Released, On trial, In development, Prototype)</label>
            <input
              id="proj-stage"
              value={form.stage || ''}
              onChange={e => setForm(prev => ({ ...prev, stage: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="proj-category" className="block text-[11px] text-gray-400 mb-1">Category</label>
              <select
                id="proj-category"
                title="Category"
                value={form.category}
                onChange={e => setForm(prev => ({ ...prev, category: e.target.value as Project['category'] }))}
                className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
              >
                {['web', 'mobile', '3d', 'ai', 'fullstack', 'iot', 'testing', 'tools', 'other'].map(c => (
                  <option key={c} value={c} className="bg-gray-900 text-white">{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="proj-status" className="block text-[11px] text-gray-400 mb-1">Status</label>
              <select
                id="proj-status"
                title="Status"
                value={form.status}
                onChange={e => setForm(prev => ({ ...prev, status: e.target.value as Project['status'] }))}
                className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
              >
                {['completed', 'in-progress', 'planned'].map(s => (
                  <option key={s} value={s} className="bg-gray-900 text-white">{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="proj-kind" className="block text-[11px] text-gray-400 mb-1">Placement</label>
            <select
              id="proj-kind"
              value={form.kind || 'project'}
              onChange={e => setForm(prev => ({ ...prev, kind: e.target.value as Project['kind'] }))}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
            >
              <option value="project" className="bg-gray-900">Project gallery</option>
              <option value="research" className="bg-gray-900">Research archive</option>
            </select>
          </div>

          <div>
            <label htmlFor="proj-tech" className="block text-[11px] text-gray-400 mb-1">Tech Stack (comma-separated)</label>
            <input
              id="proj-tech"
              value={(form.tech || form.technologies || []).join(', ')}
              onChange={e => handleTechChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
              placeholder="React, TypeScript, Node.js"
            />
          </div>

          <div>
            <label htmlFor="proj-image" className="block text-[11px] text-gray-400 mb-1">Local image path</label>
            <input
              id="proj-image"
              value={form.images?.[0] || ''}
              onChange={e => setForm(prev => ({ ...prev, images: [e.target.value, ...(prev.images || []).slice(1)] }))}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
              placeholder="/projects/project-image.webp"
            />
          </div>

          <div>
            <label htmlFor="proj-media-type" className="block text-[11px] text-gray-400 mb-1">Image type</label>
            <select
              id="proj-media-type"
              value={form.mediaType || ''}
              onChange={e => setForm(prev => ({ ...prev, mediaType: e.target.value ? e.target.value as Project['mediaType'] : undefined }))}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
            >
              <option value="" className="bg-gray-900">Unspecified</option>
              <option value="concept" className="bg-gray-900">Concept artwork</option>
              <option value="prototype" className="bg-gray-900">Prototype screen with sample data</option>
              <option value="screenshot" className="bg-gray-900">Product screenshot</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Live URL</label>
              <input
                value={form.links?.live || ''}
                onChange={e => setForm(prev => ({ ...prev, links: { ...prev.links, live: e.target.value } }))}
                className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">GitHub URL</label>
              <input
                value={form.links?.github || ''}
                onChange={e => setForm(prev => ({ ...prev, links: { ...prev.links, github: e.target.value } }))}
                className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-date" className="block text-[11px] text-gray-400 mb-1">Date</label>
            <input
              id="proj-date"
              type="date"
              title="Project Date"
              value={form.date}
              onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:border-blue-500/40 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={e => setForm(prev => ({ ...prev, featured: e.target.checked }))}
              className="rounded"
            />
            <span className="text-xs text-gray-300">Featured project (shown on homepage)</span>
          </label>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg text-sm text-gray-400 hover:text-gray-200 bg-white/5 hover:bg-white/8 transition-colors"
          >
            Cancel
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSave(form)}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white bg-gradient-to-br from-blue-500 to-indigo-600"
          >
            Save Project
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
