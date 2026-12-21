import { baselineData, parsePortfolioData, type PortfolioData } from '@/lib/portfolio-content'
import { readPublishedData } from '../admin/storage'
import { cache } from 'react'
import { isPublicPost } from '@/lib/blog'

export const getPublishedPortfolio = cache(async (): Promise<PortfolioData> => {
  try {
    const stored = await readPublishedData()
    // Normalise the baseline through the same schema as stored content, so
    // comparisons (draft status, history summaries) only see real changes.
    return parsePortfolioData(stored ?? {})
  } catch (error) {
    console.error('[portfolio] Published content unavailable; using checked-in baseline', error)
    return baselineData
  }
})

/**
 * Published content as visitors may see it: unpublished (draft) blog posts are
 * removed so they never reach page payloads or the public API.
 */
export const getPublicPortfolio = cache(async (): Promise<PortfolioData> => {
  const data = await getPublishedPortfolio()
  return { ...data, blog: data.blog.filter(isPublicPost) }
})
