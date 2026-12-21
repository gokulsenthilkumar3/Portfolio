import { Children, isValidElement, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { slugify, uniqueId } from '@/lib/blog'

function textOf(node: ReactNode): string {
  return Children.toArray(node).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child)
    if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children)
    return ''
  }).join('')
}

/**
 * Markdown for articles: GitHub-flavoured (tables, task lists, strikethrough),
 * linkable h2/h3 ids that match postHeadings(), and safe external links.
 * Raw HTML in the source is not rendered.
 */
export function Markdown({ children }: { children: string }) {
  const seen = new Map<string, number>()
  const heading = (Tag: 'h2' | 'h3') => function Heading({ children: content }: { children?: ReactNode }) {
    const id = uniqueId(slugify(textOf(content)) || 'section', seen)
    return <Tag id={id}><a href={`#${id}`} className="heading-anchor">{content}</a></Tag>
  }
  const components: Components = {
    h2: heading('h2'),
    h3: heading('h3'),
    a: ({ href, children: content }) => {
      const external = Boolean(href && /^https?:\/\//.test(href))
      return <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{content}</a>
    },
    table: ({ children: content }) => <div className="markdown-table"><table>{content}</table></div>,
  }
  return <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown></div>
}
