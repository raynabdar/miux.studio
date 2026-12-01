import { Analytics } from '@vercel/analytics/next'
import SitePreloader from '@/components/SitePreloader'
import { GradualBlur } from '@/components/ui/gradual-blur'
import CmsProvider from '@/components/cms/cms-provider'
import DiscountBanner from '@/components/cms/discount-banner'
import { getPublicContent } from '@/lib/cms/queries'
import type { Metadata, Viewport } from 'next'
import { faqs, SITE, SOCIAL_LINKS } from '@/lib/data'
import './globals.css'
import localFont from 'next/font/local'

const borscha = localFont({
  src: [
    { path: './fonts/borscha/Borscha-Light.ttf', weight: '300', style: 'normal' },
    { path: './fonts/borscha/Borscha-LightItalic.ttf', weight: '300', style: 'italic' },
    { path: './fonts/borscha/Borscha-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/borscha/Borscha-Italic.ttf', weight: '400', style: 'italic' },
    { path: './fonts/borscha/Borscha-Medium.ttf', weight: '500', style: 'normal' },
    { path: './fonts/borscha/Borscha-MediumItalic.ttf', weight: '500', style: 'italic' },
    { path: './fonts/borscha/Borscha-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: './fonts/borscha/Borscha-SemiBoldItalic.ttf', weight: '600', style: 'italic' },
    { path: './fonts/borscha/Borscha-Bold.ttf', weight: '700', style: 'normal' },
    { path: './fonts/borscha/Borscha-BoldItalic.ttf', weight: '700', style: 'italic' },
    { path: './fonts/borscha/Borscha-ExtraBold.ttf', weight: '800', style: 'normal' },
    { path: './fonts/borscha/Borscha-Black.ttf', weight: '900', style: 'normal' },
  ],
  variable: '--font-borscha',
  display: 'swap',
})

const forcen = localFont({
  src: './fonts/Forcen.ttf',
  weight: '400',
  style: 'normal',
  variable: '--font-forcen',
  display: 'swap',
})

/* ── Metadata ──────────────────────────────────────────────── */

const SITE_DESCRIPTION =
  'Miux Studio is a design and engineering studio based in Bangladesh, building brand identities and websites for teams across APAC and the UAE.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: 'Next-gen Creative Web Agency',
  description: SITE_DESCRIPTION,
  keywords: [
    'Websites for Brands',
    'Digital Businesses',
    'Custom business website',
    'Web Design Agency',
    'Web Development',
    'UI/UX Design',
    'Startup Websites',
    'Miux Studio',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: 'Miux Studio',
  publisher: 'Miux Studio',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'MIUX STUDIO — Websites for Brands & Digital Businesses',
    description: SITE_DESCRIPTION,
    url: SITE.url,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MIUX STUDIO — Websites for Brands & Digital Businesses',
    description: SITE_DESCRIPTION,
    creator: '@miuxhq',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F6F5F0',
  userScalable: true,
}

/* ── JSON-LD ───────────────────────────────────────────────── */

function buildJsonLd() {
  const address = {
    '@type': 'PostalAddress',
    addressLocality: SITE.locality,
    addressCountry: SITE.country,
  }

  const contactPoint = SITE.phoneTel
    ? {
        '@type': 'ContactPoint',
        telephone: SITE.phoneTel,
        contactType: 'customer service',
        areaServed: [...SITE.areaServed],
        availableLanguage: ['English'],
      }
    : undefined

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    email: SITE.email,
    foundingDate: String(SITE.founded),
    description:
      'Design and engineering studio specialising in brand identity, web design, web development, UI/UX, and advertising campaigns.',
    sameAs: SOCIAL_LINKS.map((link) => link.href),
    address,
    ...(contactPoint ? { contactPoint } : {}),
  }

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
  }

  const professionalService = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    description:
      'Brand design, web design, web development, UI/UX, and advertising campaigns.',
    areaServed: [...SITE.areaServed],
    address,
    ...(SITE.phoneTel ? { telephone: SITE.phoneTel } : {}),
  }

  const faqPage = {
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

  return { organization, website, professionalService, faqPage }
}

/* ── Root Layout ───────────────────────────────────────────── */

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { organization, website, professionalService, faqPage } = buildJsonLd()
  const content = await getPublicContent()

  return (
    <html lang="en" className={`${borscha.variable} ${forcen.variable}`}>
      <body className={`${borscha.className} font-sans antialiased bg-[#F6F5F0] text-[#141414] selection:bg-[#141414] selection:text-[#F6F5F0]`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('miux_preloaded')!=='true'&&window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches){document.documentElement.classList.add('miux-preload-pending')}}catch(e){}`,
          }}
        />
        <SitePreloader />
        {/* Structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalService) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
        />

        <CmsProvider value={content}>
          {children}
          <DiscountBanner />
        </CmsProvider>
        <GradualBlur
          position="top"
          target="page"
          height="4.5rem"
          strength={1.5}
          layers={4}
          curve="linear"
          exponential
          tint="rgba(255, 244, 231, 0.35)"
          autoHide
          opacity={0.45}
          saturation={0.5}
          hoverIntensity={1}
          zIndex={35}
          className="hidden sm:block"
        />
        <GradualBlur
          position="bottom"
          target="page"
          height="4.5rem"
          strength={1.5}
          layers={4}
          curve="linear"
          exponential
          tint="rgba(255, 244, 231, 0.35)"
          autoHide
          opacity={0.45}
          saturation={0.5}
          hoverIntensity={1}
          zIndex={35}
          className="hidden sm:block"
        />

        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
