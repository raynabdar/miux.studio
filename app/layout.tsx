import { Analytics } from '@vercel/analytics/next'
import SitePreloader from '@/components/SitePreloader'
import CmsProvider from '@/components/cms/cms-provider'
import DiscountBanner from '@/components/cms/discount-banner'
import { getPublicContent } from '@/lib/cms/queries'
import {
  faqJsonLd,
  organizationJsonLd,
  professionalServiceJsonLd,
  websiteJsonLd,
} from '@/lib/structured-data'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME } from '@/lib/seo'
import type { Metadata, Viewport } from 'next'
import { SITE } from '@/lib/data'
import './globals.css'
import localFont from 'next/font/local'

const borscha = localFont({
  src: [
    { path: './fonts/borscha/Borscha-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/borscha/Borscha-Italic.ttf', weight: '400', style: 'italic' },
    { path: './fonts/borscha/Borscha-Medium.ttf', weight: '500', style: 'normal' },
    { path: './fonts/borscha/Borscha-MediumItalic.ttf', weight: '500', style: 'italic' },
    { path: './fonts/borscha/Borscha-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: './fonts/borscha/Borscha-Bold.ttf', weight: '700', style: 'normal' },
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png', type: 'image/png' }],
  },
  keywords: [
    'Websites for Brands',
    'Digital Businesses',
    'Custom business website',
    'Web Design Agency',
    'Web Development',
    'UI/UX Design',
    'Startup Websites',
    'MIUX STUDIO',
  ],
  authors: [{ name: 'Rayn Abdar', url: 'https://www.raynabdar.me' }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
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
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE.url,
    siteName: SITE_NAME,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    creator: '@MiuxStudio',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#F6F5F0',
  userScalable: true,
}

/* ── JSON-LD ───────────────────────────────────────────────── */

function buildJsonLd() {
  return {
    organization: organizationJsonLd(),
    website: websiteJsonLd(),
    professionalService: professionalServiceJsonLd(),
    faqPage: faqJsonLd(),
  }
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
            __html: `try{if(sessionStorage.getItem('miux_smoke_preloaded')!=='true'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('miux-preload-pending')}}catch(e){}`,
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
        <div aria-hidden="true" className="page-edge-fade page-edge-fade-top hidden sm:block" />
        <div aria-hidden="true" className="page-edge-fade page-edge-fade-bottom hidden sm:block" />

        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
