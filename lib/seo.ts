import type { Metadata } from 'next'
import { SITE, SOCIAL_LINKS } from '@/lib/data'

export const SITE_NAME = 'Miux Studio'
export const DEFAULT_TITLE =
  'Miux Studio — Brand, Web, and Product Design Studio'
export const DEFAULT_DESCRIPTION =
  'Miux Studio is a design and engineering studio in Dhaka, Bangladesh, building brand identities, websites, and digital products for teams across APAC and the UAE.'

export const FOUNDER = {
  name: 'Rayn Abdar',
  sameAs: ['https://x.com/raynabdar', 'https://www.raynabdar.me'],
} as const

export const ORGANIZATION_SAME_AS = [
  'https://x.com/MiuxStudio',
  ...SOCIAL_LINKS.map((link) => link.href),
]

type PageMetaInput = {
  title: string
  description: string
  path: string
  index?: boolean
}

export function pageMetadata({
  title,
  description,
  path,
  index = true,
}: PageMetaInput): Metadata {
  const url = path === '/' ? SITE.url : `${SITE.url}${path}`
  const fullTitle = path === '/' ? DEFAULT_TITLE : `${title} | ${SITE_NAME}`

  return {
    title: path === '/' ? { absolute: DEFAULT_TITLE } : title,
    description,
    alternates: { canonical: path },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
  }
}
