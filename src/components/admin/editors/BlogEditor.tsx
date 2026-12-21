'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Eye, ExternalLink, Maximize2, Minimize2, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useAdmin } from '../AdminProvider'
import type { BlogPost } from '@/lib/types/portfolio'
import { formatPostDate, postSlug, readingTime, slugify, wordCount } from '@/lib/blog'
import { Markdown } from '@/components/shared/Markdown'

const input = 'w-full rounded-lg border border-white/10 bg-black/20 px-2.5 py-1.5 text-xs text-white outline-none transition-colors focus:border-blue-500/50'
const label = 'mb-1 block text-[10px] font-medium text-gray-400'

const today = () => new Date().toISOString().slice(0, 10)
const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value)

function problems(post: BlogPost, all: BlogPost[]): string[] {
  const list: string[] = []
  if (!post.title.trim()) list.push('Add a title.')
  if (!post.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) list.push('Add a slug (lowercase letters, numbers, hyphens).')
  else if (all.some(other => other.id !== post.id && postSlug(other) === post.slug)) list.push('Another post already uses this slug.')
  if (post.coverImage && !/^\/(?!\/)[a-zA-Z0-9/_-]+\.(webp|png|jpe?g|svg)$/i.test(post.coverImage)) list.push('Cover image must be a local path such as /blog/cover.webp.')
  return list
}

function Editor({ post, posts, onChange }: { post: BlogPost; posts: BlogPost[]; onChange: (post: BlogPost) => void }) {
  const [form, setForm] = useState(post)
  const [mode, setMode] = useState<'write' | 'preview'>('write')
  const [fullscreen, setFullscreen] = useState(false)
  const [tagText, setTagText] = useState((post.tags ?? []).join(', '))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const issues = problems(form, posts)

  // Keep local state in step when the post changes elsewhere (restore,
  // discard), but never while a local edit is still waiting to be saved.
  useEffect(() => {
    if (timer.current) return
    setForm(post)
    setTagText((post.tags ?? []).join(', '))
  }, [post])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  useEffect(() => {
    if (!fullscreen) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setFullscreen(false) } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [fullscreen])

  const update = (changes: Partial<BlogPost>) => {
    const next = { ...form, ...changes }
    if ('content' in changes) next.readTime = readingTime(next.content)
    setForm(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    // Only send content the schema accepts; the form shows what is missing.
    if (!problems(next, posts).length) {
      timer.current = setTimeout(() => { timer.current = null; onChange(next) }, 350)
    }
  }

  const setTitle = (title: string) => {
    // The slug follows the title until it is edited by hand.
    const following = !form.slug || form.slug === slugify(form.title)
    update(following ? { title, slug: slugify(title) } : { title })
  }

  const words = wordCount(form.content)
  const live = form.status !== 'draft'

  const contentArea = (
    <div className={fullscreen ? 'grid h-full min-h-0 gap-4 lg:grid-cols-2' : ''}>
      {(fullscreen || mode === 'write') && (
        <textarea
          id={`post-content-${form.id}`}
          value={form.content}
          onChange={event => update({ content: event.target.value })}
          rows={fullscreen ? undefined : 14}
          spellCheck
          autoFocus={fullscreen}
          className={`${input} font-mono leading-relaxed ${fullscreen ? 'h-full min-h-0 resize-none text-sm' : 'resize-y'}`}
          placeholder={'## A heading\n\nWrite in Markdown. Tables, task lists and code blocks work.'}
          aria-label="Post content in Markdown"
        />
      )}
      {(fullscreen || mode === 'preview') && (
        <div className={`blog-post overflow-y-auto rounded-lg border border-white/10 bg-black/20 p-4 ${fullscreen ? 'h-full min-h-0' : 'max-h-[28rem]'}`} aria-label="Preview">
          {form.content.trim() ? <Markdown>{form.content}</Markdown> : <p className="text-xs text-gray-500">Nothing to preview yet.</p>}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-3 border-t border-white/[0.06] p-3">
      <div className="flex rounded-lg border border-white/10 p-0.5 text-[11px]" role="radiogroup" aria-label="Visibility">
        {(['draft', 'published'] as const).map(status => {
          const active = (status === 'published') === live
          return (
            <button key={status} type="button" role="radio" aria-checked={active} onClick={() => update({ status })}
              className={`flex-1 rounded-md py-1.5 font-semibold transition-colors ${active ? (status === 'draft' ? 'bg-amber-500/20 text-amber-200' : 'bg-emerald-500/20 text-emerald-200') : 'text-gray-400 hover:text-white'}`}>
              {status === 'draft' ? 'Draft — hidden' : 'Published — visible'}
            </button>
          )
        })}
      </div>
      <p className="text-[10px] text-gray-500">{live ? 'Visible on the blog, RSS and sitemap after you publish the site.' : 'Only you can see this post. Switch to Published, then publish the site.'}</p>

      <div>
        <label className={label} htmlFor={`post-title-${form.id}`}>Title</label>
        <input id={`post-title-${form.id}`} value={form.title} onChange={event => setTitle(event.target.value)} className={input} placeholder="Post title" />
      </div>

      <div>
        <label className={label} htmlFor={`post-slug-${form.id}`}>URL slug</label>
        <div className="flex items-center gap-1 text-[11px] text-gray-500">
          <span>/blog/</span>
          <input id={`post-slug-${form.id}`} value={form.slug ?? ''} onChange={event => update({ slug: slugify(event.target.value) || event.target.value.toLowerCase() })} className={input} placeholder="my-post" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor={`post-date-${form.id}`}>Date</label>
          <input id={`post-date-${form.id}`} type={isIsoDate(form.date) ? 'date' : 'text'} value={form.date} onChange={event => update({ date: event.target.value })} className={input} />
        </div>
        <div>
          <label className={label} htmlFor={`post-category-${form.id}`}>Category</label>
          <input id={`post-category-${form.id}`} value={form.category} onChange={event => update({ category: event.target.value })} className={input} placeholder="Testing" />
        </div>
      </div>

      <div>
        <label className={label} htmlFor={`post-tags-${form.id}`}>Tags (comma-separated)</label>
        <input id={`post-tags-${form.id}`} value={tagText} onChange={event => { setTagText(event.target.value); update({ tags: [...new Set(event.target.value.split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 12) }) }} className={input} placeholder="k6, performance" />
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-3">
        <div>
          <label className={label} htmlFor={`post-cover-${form.id}`}>Cover image (optional, local path)</label>
          <input id={`post-cover-${form.id}`} value={form.coverImage ?? ''} onChange={event => update({ coverImage: event.target.value || undefined })} className={input} placeholder="/blog/cover.webp" />
        </div>
        <label className="flex min-h-8 items-center gap-1.5 text-[11px] text-gray-300">
          <input type="checkbox" checked={Boolean(form.featured)} onChange={event => update({ featured: event.target.checked })} /> Featured
        </label>
      </div>

      <div>
        <label className={label} htmlFor={`post-excerpt-${form.id}`}>Summary <span className={form.excerpt.length > 200 ? 'text-amber-300' : 'text-gray-500'}>· {form.excerpt.length}/200 recommended</span></label>
        <textarea id={`post-excerpt-${form.id}`} value={form.excerpt} onChange={event => update({ excerpt: event.target.value })} rows={2} className={`${input} resize-none`} placeholder="One or two sentences for the blog list and search results" />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className={label + ' mb-0'}>Content (Markdown) · {words.toLocaleString()} words · {form.readTime}</span>
          <div className="flex items-center gap-1">
            {!fullscreen && (
              <button type="button" onClick={() => setMode(mode === 'write' ? 'preview' : 'write')} className="flex min-h-7 items-center gap-1 rounded-md px-2 text-[10px] text-gray-300 hover:bg-white/5">
                {mode === 'write' ? <><Eye size={11} aria-hidden="true" /> Preview</> : <><Pencil size={11} aria-hidden="true" /> Write</>}
              </button>
            )}
            <button type="button" onClick={() => setFullscreen(true)} className="flex min-h-7 items-center gap-1 rounded-md px-2 text-[10px] text-gray-300 hover:bg-white/5">
              <Maximize2 size={11} aria-hidden="true" /> Full screen
            </button>
          </div>
        </div>
        {!fullscreen && contentArea}
      </div>

      {issues.length > 0 && (
        <ul className="space-y-0.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-[10px] text-amber-200" role="status">
          {issues.map(issue => <li key={issue}>{issue} Changes are kept here and saved once this is fixed.</li>)}
        </ul>
      )}

      {live && (
        <a href={`/blog/${postSlug(form)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-blue-300 hover:underline">
          <ExternalLink size={10} aria-hidden="true" /> Open live article (after publishing)
        </a>
      )}

      {fullscreen && createPortal(
        <div data-own-focus className="fixed inset-0 z-[10000] flex flex-col bg-[#0a0f1e] p-4" role="dialog" aria-modal="true" aria-label={`Writing ${form.title || 'post'}`}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <input value={form.title} onChange={event => setTitle(event.target.value)} className="min-w-0 flex-1 bg-transparent text-lg font-semibold text-white outline-none" aria-label="Title" placeholder="Post title" />
            <span className="hidden text-[11px] text-gray-400 sm:inline">{words.toLocaleString()} words · {form.readTime} · saved as draft as you type</span>
            <button type="button" onClick={() => setFullscreen(false)} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs text-gray-200 hover:bg-white/5">
              <Minimize2 size={12} aria-hidden="true" /> Done
            </button>
          </div>
          <div className="min-h-0 flex-1">{contentArea}</div>
        </div>,
        // Rendered on <body>: the sliding panel creates its own stacking
        // context, which would otherwise keep this under the admin toolbar.
        document.body,
      )}
    </div>
  )
}

export function BlogEditor() {
  const { portfolioData, updateSection } = useAdmin()
  const posts = useMemo(() => portfolioData.blog ?? [], [portfolioData.blog])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const latest = useRef(posts)
  useEffect(() => { latest.current = posts }, [posts])

  const sorted = useMemo(() => {
    const term = query.trim().toLowerCase()
    return [...posts]
      .filter(post => !term || [post.title, post.category, ...(post.tags ?? [])].join(' ').toLowerCase().includes(term))
      .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
  }, [posts, query])

  const savePost = (next: BlogPost) => {
    // Read the newest list so quick edits to two posts never overwrite each other.
    // A post that is already live records the date of its latest edit.
    void updateSection('blog', latest.current.map(post => post.id === next.id ? { ...next, updated: post.status !== 'draft' && next.date !== today() ? today() : next.updated } : post))
  }

  const remove = (post: BlogPost) => {
    if (!window.confirm(`Delete "${post.title || 'Untitled'}"? You can bring it back from History until it ages out.`)) return
    void updateSection('blog', posts.filter(item => item.id !== post.id))
  }

  const add = () => {
    const id = `post-${Date.now().toString(36)}`
    const post: BlogPost = {
      id,
      title: 'Untitled post',
      slug: `untitled-${Date.now().toString(36)}`,
      date: today(),
      readTime: '1 min read',
      category: 'Engineering',
      excerpt: '',
      content: '',
      tags: [],
      featured: false,
      status: 'draft',
    }
    void updateSection('blog', [post, ...posts])
    setExpandedId(id)
  }

  const drafts = posts.filter(post => post.status === 'draft').length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-gray-400">{posts.length} posts · {posts.length - drafts} live · {drafts} drafts</p>
        <button type="button" onClick={add} className="flex min-h-8 items-center gap-1 rounded-lg bg-blue-500/20 px-3 text-[11px] font-semibold text-blue-200 hover:bg-blue-500/30">
          <Plus size={12} aria-hidden="true" /> New post
        </button>
      </div>

      {posts.length > 3 && (
        <label className="relative block">
          <span className="sr-only">Search posts</span>
          <Search size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" aria-hidden="true" />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search title, category or tag" className={`${input} pl-7`} />
        </label>
      )}

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {sorted.map(post => {
            const open = expandedId === post.id
            return (
              <motion.div key={post.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.03]">
                <div className="flex items-center gap-2 p-3">
                  <button type="button" onClick={() => setExpandedId(open ? null : post.id)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${post.status === 'draft' ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>{post.status === 'draft' ? 'Draft' : 'Live'}</span>
                        {post.featured && <Star size={11} className="shrink-0 fill-amber-300 text-amber-300" aria-label="Featured" />}
                        <span className="truncate text-xs font-semibold text-white">{post.title || 'Untitled'}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-gray-500">{post.category} · {formatPostDate(post.date)} · {post.readTime}</span>
                    </span>
                    {open ? <ChevronUp size={14} className="text-gray-500" aria-hidden="true" /> : <ChevronDown size={14} className="text-gray-500" aria-hidden="true" />}
                  </button>
                  <button type="button" onClick={() => remove(post)} className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-400" aria-label={`Delete ${post.title || 'post'}`}>
                    <Trash2 size={12} aria-hidden="true" />
                  </button>
                </div>
                {open && <Editor post={post} posts={posts} onChange={savePost} />}
              </motion.div>
            )
          })}
        </AnimatePresence>
        {!posts.length && <p className="text-[11px] text-gray-400">No posts yet. Start one with New post.</p>}
      </div>
    </div>
  )
}
