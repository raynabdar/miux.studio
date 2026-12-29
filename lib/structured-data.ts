import { faqs, projects, SITE, SOCIAL_LINKS } from '@/lib/data'
import {
  DEFAULT_DESCRIPTION,
  FOUNDER,
  ORGANIZATION_SAME_AS,
  SITE_NAME,
} from '@/lib/seo'

const address = {
  '@type': 'PostalAddress',
  addressLocality: SITE.locality,
  addressCountry: SITE.country,
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE_NAME,
    legalName: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    image: `${SITE.url}/opengraph-image`,
    email: SITE.email,
    foundingDate: String(SITE.founded),
    description: DEFAULT_DESCRIPTION,
    founder: {
      '@type': 'Person',
      name: FOUNDER.name,
      sameAs: [...FOUNDER.sameAs],
    },
    sameAs: ORGANIZATION_SAME_AS,
    address,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phoneTel,
      email: SITE.email,
      contactType: 'customer service',
      areaServed: [...SITE.areaServed],
      availableLanguage: ['English'],
    },
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE_NAME,
    url: SITE.url,
    description: DEFAULT_DESCRIPTION,
    publisher: { '@id': `${SITE.url}/#organization` },
    inLanguage: 'en',
  }
}

export function professionalServiceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE.url}/#service`,
    name: SITE_NAME,
    url: SITE.url,
    image: `${SITE.url}/opengraph-image`,
    email: SITE.email,
    telephone: SITE.phoneTel,
    description:
      'Brand design, web design, web development, UI/UX, AI automation, and advertising campaigns.',
    areaServed: [...SITE.areaServed],
    address,
    founder: {
      '@type': 'Person',
      name: FOUNDER.name,
      sameAs: [...FOUNDER.sameAs],
    },
    sameAs: [...SOCIAL_LINKS.map((link) => link.href), 'https://x.com/MiuxStudio'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Studio services',
      itemListElement: [
        'Brand Design and Identity',
        'Web Design and UI/UX',
        'Web Development',
        'AI Automation and Systems',
        'Ads and Campaign Strategy',
      ].map((name) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name },
      })),
    },
  }
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function projectJsonLd(project: {
  title: string
  slug: string
  description: string
  category: string
  image: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url: `${SITE.url}/work/${project.slug}`,
    image: project.image,
    genre: project.category,
    creator: { '@id': `${SITE.url}/#organization` },
    publisher: { '@id': `${SITE.url}/#organization` },
  }
}

export function workCollectionJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Miux Studio Work and Case Studies',
    url: `${SITE.url}/work`,
    hasPart: projects.map((project) => ({
      '@type': 'CreativeWork',
      name: project.title,
      url: `${SITE.url}/work/${project.slug}`,
    })),
  }
}
