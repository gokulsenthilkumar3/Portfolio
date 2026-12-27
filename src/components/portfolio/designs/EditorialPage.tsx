import Link from 'next/link'
import type { ReactNode } from 'react'

/** Frame for the pages outside the home page: same edges, headings and columns as the home sections. */
export function EditorialPage({ name, title, lead, children }: { name: string; title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <article className="ed-shell">
      <div className="ed-frame">
        <header className="ed-page-head">
          <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">{name}</span></nav>
          <h1>{title}</h1>
          <p>{lead}</p>
        </header>
        {children}
      </div>
    </article>
  )
}

export function EditorialPageSection({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="ed-section" aria-labelledby={`${id}-title`}>
      <header className="ed-section__head">
        <h2 id={`${id}-title`} className="ed-section__title">{title}</h2>
        {intro && <p className="ed-section__intro">{intro}</p>}
      </header>
      <div>{children}</div>
    </section>
  )
}
