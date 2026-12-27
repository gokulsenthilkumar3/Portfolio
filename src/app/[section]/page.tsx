import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { Comments } from '@/components/shared/Comments'
import { ResumeDocument } from '@/components/portfolio/ResumeDocument'
import { PrintButton } from '@/components/shared/PrintButton'

const titles: Record<string, string> = { now: 'Now', uses: 'Tools I use', resume: 'Resume', guestbook: 'Guestbook' }
type Props = { params: Promise<{ section: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
 const { section } = await params
 const data = await getPublishedPortfolio()
 return { title: (titles[section] || 'Not found') + ' | ' + data.personal.name, alternates: { canonical: '/' + section } }
}
export default async function ContentPage({ params }: Props) {
 const { section } = await params
 if (!titles[section]) notFound()
 const data = await getPublishedPortfolio()
 const { personal, extras } = data
 if (section === 'resume') return <article id="resume" className="editorial-page resume-page">
 <nav aria-label="Breadcrumb" className="no-print"><Link href="/">Home</Link> / <span aria-current="page">{titles[section]}</span></nav>
 <div className="resume-actions no-print">{personal.resume && <a href={personal.resume} download>Download PDF</a>}<PrintButton /><Link href="/#contact">Contact</Link></div>
 <ResumeDocument data={data} />
 </article>
 return <article className="editorial-page">
 <nav aria-label="Breadcrumb" className="no-print"><Link href="/">Home</Link> / <span aria-current="page">{titles[section]}</span></nav>
 <h1>{titles[section]}</h1>
 {(section === 'now' || section === 'uses') && <><p className="editorial-lead">{section === 'now' ? 'A snapshot of what has my attention.' : 'The tools behind my work.'}</p><p>Updated {extras.updated}</p><ul className="editorial-list">{extras[section].map(item => <li key={item}>{item}</li>)}</ul><Link href="/#projects">Explore the projects</Link></>}
 {section === 'guestbook' && <><p className="editorial-lead">A place for questions, ideas, and a hello.</p><Comments scene /></>}
 </article>
}
