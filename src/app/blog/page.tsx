import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { formatPostDate, postSlug, publicPosts } from '@/lib/blog'
import type { BlogPost } from '@/lib/types/portfolio'

type Props = { searchParams: Promise<{ tag?: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublishedPortfolio()
  return {
    title: 'Writing | ' + data.personal.name,
    description: 'Notes on testing, building and shipping software by ' + data.personal.name + '.',
    alternates: { canonical: '/blog', types: { 'application/rss+xml': '/feed.xml' } },
  }
}

function PostCard({ post, lead = false }: { post: BlogPost; lead?: boolean }) {
  const href = '/blog/' + postSlug(post)
  return (
    <article className={'blog-card' + (lead ? ' blog-card--lead' : '')}>
      {post.coverImage && lead && (
        <Link href={href} tabIndex={-1} aria-hidden="true" className="blog-card__cover">
          <Image src={post.coverImage} alt="" width={1200} height={630} sizes="(max-width: 900px) 100vw, 60vw" />
        </Link>
      )}
      <div className="blog-card__body">
        <p className="blog-meta">
          {post.category && <span className="blog-meta__category">{post.category}</span>}
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <span>{post.readTime}</span>
        </p>
        <h2 className="blog-card__title"><Link href={href}>{post.title}</Link></h2>
        <p className="blog-card__excerpt">{post.excerpt}</p>
        {!!post.tags?.length && (
          <ul className="blog-tags" aria-label="Tags">
            {post.tags.map(tag => <li key={tag}><Link href={'/blog?tag=' + encodeURIComponent(tag)}>#{tag}</Link></li>)}
          </ul>
        )}
      </div>
    </article>
  )
}

export default async function BlogIndex({ searchParams }: Props) {
  const { tag } = await searchParams
  const data = await getPublishedPortfolio()
  const posts = publicPosts(data.blog)
  const tags = [...new Set(posts.flatMap(post => post.tags ?? []))].sort((a, b) => a.localeCompare(b))
  const activeTag = tag && tags.includes(tag) ? tag : undefined
  const visible = activeTag ? posts.filter(post => post.tags?.includes(activeTag)) : posts
  const lead = activeTag ? undefined : visible.find(post => post.featured) ?? visible[0]
  const rest = visible.filter(post => post !== lead)

  const byYear = new Map<string, BlogPost[]>()
  for (const post of rest) {
    const year = Number.isNaN(Date.parse(post.date)) ? 'Earlier' : String(new Date(post.date).getUTCFullYear())
    byYear.set(year, [...(byYear.get(year) ?? []), post])
  }

  return (
    <article className="editorial-page blog-index">
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">Writing</span></nav>
      <header className="blog-index__header">
        <h1>Writing</h1>
        <p className="editorial-lead">Notes from testing and building software: what worked, what broke, and what I would do differently.</p>
        <p className="blog-index__actions">
          <a href="/feed.xml">Subscribe via RSS</a>
          <span aria-hidden="true">·</span>
          <span>{posts.length} {posts.length === 1 ? 'article' : 'articles'}</span>
        </p>
      </header>

      {tags.length > 0 && (
        <nav className="blog-filter" aria-label="Filter by tag">
          <Link href="/blog" aria-current={!activeTag ? 'page' : undefined}>All</Link>
          {tags.map(item => (
            <Link key={item} href={'/blog?tag=' + encodeURIComponent(item)} aria-current={activeTag === item ? 'page' : undefined}>#{item}</Link>
          ))}
        </nav>
      )}

      {lead && <PostCard post={lead} lead />}

      {[...byYear.entries()].map(([year, list]) => (
        <section key={year} className="blog-year" aria-labelledby={'year-' + year}>
          <h2 id={'year-' + year} className="blog-year__label">{year}</h2>
          <div className="blog-list">{list.map(post => <PostCard key={post.id} post={post} />)}</div>
        </section>
      ))}

      {!posts.length && (
        <div className="blog-empty">
          <p>No articles published yet. The first ones are on their way.</p>
          <Link href="/#projects">Explore the project notes in the meantime</Link>
        </div>
      )}

      {data.microblogs.length > 0 && (
        <section className="blog-notes" aria-labelledby="short-notes">
          <h2 id="short-notes">Short notes</h2>
          <ol>
            {data.microblogs.map(note => (
              <li key={note.id}><time dateTime={note.date}>{formatPostDate(note.date)}</time><p>{note.text}</p></li>
            ))}
          </ol>
        </section>
      )}
    </article>
  )
}
