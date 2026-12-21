import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { ReadingProgress } from '@/components/shared/ReadingProgress'
import { Comments } from '@/components/shared/Comments'
import { Markdown } from '@/components/shared/Markdown'
import { adjacentPosts, formatPostDate, isPublicPost, postHeadings, postSlug } from '@/lib/blog'

type Props = { params: Promise<{ slug: string }> }

async function findPost(slug: string) {
  const data = await getPublishedPortfolio()
  const post = data.blog.find(p => postSlug(p) === slug && isPublicPost(p))
  return { data, post }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { data, post } = await findPost(slug)
  if (!post) return { title: 'Not found' }
  const images = post.coverImage ? [{ url: post.coverImage }] : undefined
  return {
    title: post.title + ' | ' + data.personal.name,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: '/blog/' + slug },
    openGraph: { type: 'article', title: post.title, description: post.excerpt, publishedTime: post.date, modifiedTime: post.updated, authors: [data.personal.name], tags: post.tags, images },
    twitter: { card: post.coverImage ? 'summary_large_image' : 'summary', title: post.title, description: post.excerpt },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const { data, post } = await findPost(slug)
  if (!post) notFound()

  const headings = postHeadings(post.content)
  const { older, newer } = adjacentPosts(data.blog, slug)
  const base = (process.env.NEXT_PUBLIC_SITE_URL || data.seo.siteUrl).replace(/\/$/, '')
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    ...(post.updated ? { dateModified: post.updated } : {}),
    author: { '@type': 'Person', name: data.personal.name, url: base },
    keywords: post.tags?.join(', '),
    mainEntityOfPage: base + '/blog/' + slug,
    ...(post.coverImage ? { image: base + post.coverImage } : {}),
  }

  return (
    <article className="editorial-page blog-post">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/blog">Writing</Link> / <span aria-current="page">{post.title}</span></nav>

      <header className="blog-post__header">
        <p className="blog-meta">
          {post.category && <span className="blog-meta__category">{post.category}</span>}
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <span>{post.readTime}</span>
          {post.updated && post.updated !== post.date && <span>Updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time></span>}
        </p>
        <h1>{post.title}</h1>
        <p className="editorial-lead">{post.excerpt}</p>
        {!!post.tags?.length && (
          <ul className="blog-tags" aria-label="Tags">
            {post.tags.map(tag => <li key={tag}><Link href={'/blog?tag=' + encodeURIComponent(tag)}>#{tag}</Link></li>)}
          </ul>
        )}
      </header>

      {post.coverImage && (
        <Image className="blog-post__cover" src={post.coverImage} alt="" width={1200} height={630} priority sizes="(max-width: 900px) 100vw, 70rem" />
      )}

      <div className={'blog-post__layout' + (headings.length >= 3 ? ' has-toc' : '')}>
        {headings.length >= 3 && (
          <nav className="blog-toc" aria-label="Contents">
            <p>Contents</p>
            <ol>
              {headings.map(heading => (
                <li key={heading.id} className={heading.depth === 3 ? 'is-sub' : undefined}><a href={'#' + heading.id}>{heading.text}</a></li>
              ))}
            </ol>
          </nav>
        )}
        <div className="blog-post__body">
          <Markdown>{post.content}</Markdown>
          <footer className="blog-post__footer">
            <p>Thanks for reading. Questions or corrections? <Link href="/#contact">Send me a message</Link>.</p>
          </footer>
        </div>
      </div>

      {(older || newer) && (
        <nav className="blog-pager" aria-label="More articles">
          {older ? <Link href={'/blog/' + postSlug(older)} rel="prev"><small>Older</small><span>{older.title}</span></Link> : <span />}
          {newer ? <Link href={'/blog/' + postSlug(newer)} rel="next" className="is-next"><small>Newer</small><span>{newer.title}</span></Link> : <span />}
        </nav>
      )}

      <Comments />
    </article>
  )
}
