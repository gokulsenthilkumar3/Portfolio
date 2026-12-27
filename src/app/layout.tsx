import type { Metadata, Viewport } from 'next'
import 'lenis/dist/lenis.css'
import '../styles/globals.css'
import '../styles/shared.css'
import '../styles/editorial.css'
import '../styles/designs.css'
import '../styles/blog.css'
import '../styles/resume.css'
import { AdminClientWrapper } from '@/components/admin/AdminClientWrapper'
import { Toaster } from 'sonner'
import { getPublicPortfolio, getPublishedPortfolio } from '@/lib/server/portfolio'
import { Analytics } from '@vercel/analytics/react'
import { PublicChrome } from '@/components/shared/PublicChrome'
import { ExploreTools } from '@/components/shared/ExploreTools'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPublishedPortfolio()
  const base = process.env.NEXT_PUBLIC_SITE_URL || seo.siteUrl
  return {
    metadataBase: new URL(base),
    title: { default: seo.title, template: `%s | ${seo.author}` },
    description: seo.description,
    keywords: seo.keywords,
    authors: [{ name: seo.author }],
    alternates: { canonical: base },
    openGraph: {
      title: seo.title, description: seo.description, type: 'website', url: base,
      siteName: seo.author,
      images: [{ url: seo.ogImage, width: 1200, height: 630, alt: `${seo.author} portfolio` }],
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description, images: [seo.ogImage] },
    // The number makes browsers fetch the new icon instead of their saved copy.
    icons: {
      icon: [{ url: '/favicon.ico?v=2', sizes: '48x48' }, { url: '/icon.svg?v=2', type: 'image/svg+xml' }],
      apple: '/apple-touch-icon.png?v=2',
    },
    manifest: '/site.webmanifest',
  }
}

// Separate viewport export — avoids Next.js metadata warning
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f2eb' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1916' },
  ],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialData = await getPublicPortfolio()
  const { personal, seo } = initialData
  const base = process.env.NEXT_PUBLIC_SITE_URL || seo.siteUrl
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Person', name: personal.name,
    url: base, sameAs: [personal.github, personal.linkedin, personal.twitter].filter(Boolean),
    jobTitle: personal.title,
  }
  return (
    <html lang="en" data-theme="light" data-design="editorial">
      <head>
        <link rel="preload" href="/fonts/satoshi-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* JSON-LD structured data for Google Search rich results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body suppressHydrationWarning>
        {/* Skip-to-content — standard a11y pattern for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:text-sm focus:font-medium focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Skip to main content
        </a>
          <AdminClientWrapper initialData={initialData}>
            <PublicChrome />
            <main id="main-content">{children}</main>
            <ExploreTools />
            {/* Toaster lives here so it's available to all sections */}
            <Toaster theme="system" position="bottom-right" richColors closeButton />
          </AdminClientWrapper>
        {/* Vercel Analytics — privacy-first, no cookies */}
        <Analytics />
      </body>
    </html>
  )
}
