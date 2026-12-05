import type { Metadata } from 'next'
import { SITE } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Studio Insights & Journal | MIUX STUDIO',
  description:
    'Perspectives on brand building, design systems, web engineering, UI/UX, and growth from the MIUX STUDIO team.',
  alternates: {
    canonical: '/blogs',
  },
  openGraph: {
    title: 'Studio Insights & Journal | MIUX STUDIO',
    description:
      'Perspectives on brand building, design systems, web engineering, UI/UX, and growth from the MIUX STUDIO team.',
    url: `${SITE.url}/blogs`,
    siteName: SITE.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Studio Insights & Journal | MIUX STUDIO',
    description:
      'Perspectives on brand building, design systems, web engineering, UI/UX, and growth from the MIUX STUDIO team.',
  },
}

export default function BlogsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'MIUX STUDIO Insights & Journal',
    url: `${SITE.url}/blogs`,
    description:
      'Perspectives on brand building, design systems, web engineering, UI/UX, and growth from the MIUX STUDIO team.',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      {children}
    </>
  )
}
