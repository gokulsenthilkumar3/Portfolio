import { isPublicPost } from '@/lib/blog'
import { sortByNewest } from '@/lib/portfolio-helpers'
import type { PortfolioData } from '@/lib/portfolio-content'

export type PageLink = { label: string; href: string }

/** Every public page, grouped. The Sitemap page and the Find a page window both read this list. */
export function getSitePages({ projects, blog }: Pick<PortfolioData, 'projects' | 'blog'>): { title: string; links: PageLink[] }[] {
  const pages: PageLink[] = [
    { label: 'Home', href: '/' },
    { label: 'Experience', href: '/#about' },
    { label: 'Skills', href: '/#skills' },
    { label: 'Research', href: '/projects/forex-prediction/' },
    { label: 'Contact', href: '/#contact' },
    { label: 'All projects', href: '/projects/' },
    { label: 'Resume', href: '/resume/' },
    ...(blog.some(isPublicPost) ? [{ label: 'Writing', href: '/blog/' }] : []),
    { label: 'What I am doing now', href: '/now/' },
    { label: 'Tools I use', href: '/now/#tools' },
    { label: 'Career plan', href: '/now/#career-plan' },
    { label: 'Get the apps', href: '/downloads/' },
    { label: 'Guestbook', href: '/guestbook/' },
    { label: 'Sitemap', href: '/sitemap/' },
  ]
  return [
    { title: 'Pages', links: pages },
    { title: 'Projects', links: sortByNewest(projects.filter((project) => project.kind !== 'research')).map((project) => ({ label: project.title, href: `/projects/${project.id}/` })) },
  ]
}
