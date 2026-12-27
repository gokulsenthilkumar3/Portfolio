import type { MetadataRoute } from 'next'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { postSlug, publicPosts } from '@/lib/blog'

// Content is published at runtime (KV), so build the sitemap per request,
// cached for an hour, instead of freezing it at deploy time.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPublishedPortfolio()
  const base = process.env.NEXT_PUBLIC_SITE_URL || data.seo.siteUrl
  return [
    ...['projects', 'now', 'resume', ...(publicPosts(data.blog).length ? ['blog'] : []), 'guestbook', 'sitemap'].map(path => ({ url: base + '/' + path, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...publicPosts(data.blog).map(post => ({ url: base + '/blog/' + postSlug(post), lastModified: post.updated || post.date || undefined, changeFrequency: 'monthly' as const, priority: 0.6 })),
    { url: `${base}/downloads/`, changeFrequency: 'weekly', priority: 0.8 },
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...data.projects.map((project) => ({
      url: `${base}/projects/${project.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
