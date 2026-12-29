import { Footer, Navbar } from "@/components/site-shell";
import { StartupsRoster } from "@/components/startups-roster";
import { SITE } from "@/lib/data";
import { categorizeStartup, STARTUP_CATEGORIES, startupEntries } from "@/lib/startups";
import { getStartups } from "@/lib/cms/queries";
import { CheckIcon } from "@/components/ui/check";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Startups & Businesses We Work With",
  description:
    "48+ startups and businesses across APAC and the UAE trust MIUX STUDIO for brand identity, web design, product interfaces and AI systems. See the roster and selected case studies.",
  alternates: {
    canonical: "/startups",
  },
  openGraph: {
    title: "Startups & Businesses We Work With | MIUX STUDIO",
    description:
      "48+ startups and businesses across APAC and the UAE trust MIUX STUDIO for brand, web and product work.",
    url: "/startups",
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Startups & Businesses We Work With | MIUX STUDIO",
    description:
      "48+ startups and businesses across APAC and the UAE trust MIUX STUDIO for brand, web and product work.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Startups & Businesses We Work With",
  description:
    "A roster of startups and businesses across APAC and the UAE that have worked with MIUX STUDIO.",
  url: `${SITE.url}/startups`,
  isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
  hasPart: startupEntries
    .filter((entry) => entry.slug)
    .map((entry) => ({
      "@type": "CreativeWork",
      name: entry.name,
      url: `${SITE.url}/work/${entry.slug}`,
    })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
    {
      "@type": "ListItem",
      position: 2,
      name: "Startups & Businesses",
      item: `${SITE.url}/startups`,
    },
  ],
};

const SERVICES_COVERED = [
  "Brand Identity",
  "Web Design",
  "Web Development",
  "UI/UX Design",
  "Campaigns",
  "AI Systems",
];

export default async function StartupsPage() {
  const cmsStartups = await getStartups();
  const liveEntries = cmsStartups.map((entry) => ({
    id: entry.id,
    name: entry.name,
    sector: entry.sector || "Partners",
    region: entry.region || "Global",
    service: entry.service || "Studio collaboration",
    note: entry.description,
    slug: entry.slug ?? undefined,
    link:
      entry.websiteUrl && !entry.websiteUrl.includes("/work/")
        ? entry.websiteUrl
        : undefined,
    logoUrl: entry.logoUrl,
    category: categorizeStartup({
      name: entry.name,
      sector: entry.sector || "Partners",
      service: entry.service || "Studio collaboration",
      note: entry.description,
    }),
  }));
  const liveGroups = STARTUP_CATEGORIES.map((category) => ({
    label: category,
    entries: liveEntries.filter((entry) => entry.category === category),
  })).filter((group) => group.entries.length > 0);
  const startupEntries = liveEntries;
  const startupsByCategory = liveGroups;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="bg-[#F6F5F0] text-[#141414]">
        <section className="relative overflow-hidden px-5 pb-16 pt-32 sm:pt-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 h-[620px] w-[1000px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.12)_0%,rgba(234,88,12,0.04)_45%,transparent_70%)] blur-[110px]"
          />
          <div className="relative mx-auto max-w-6xl">
            <nav aria-label="Breadcrumb" className="text-xs text-[#78756E]">
              <Link href="/" className="transition-colors hover:text-[#141414]">
                Home
              </Link>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span className="text-[#141414]">Startups &amp; Businesses</span>
            </nav>

            <p className="mt-10 font-display text-2xl italic text-orange-700">
              {startupEntries.length}+ partners
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Startups &amp; businesses that trusted us with the hard part.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#5C5A55] sm:text-lg">
              Founders, operators and product teams across APAC and the UAE.
              Some engagements are public case studies; others stay under NDA,
              so we describe the work without the name.
            </p>

            <dl className="mt-10 grid grid-cols-3 gap-3 sm:max-w-xl sm:gap-6">
              <div className="rounded-2xl border border-[#141414]/[0.10] bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:p-5">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#78756E] sm:text-xs">
                  Partners
                </dt>
                <dd className="mt-1 font-display text-3xl tabular-nums text-[#141414] sm:text-4xl">
                  {startupEntries.length}+
                </dd>
              </div>
              <div className="rounded-2xl border border-[#141414]/[0.10] bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:p-5">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#78756E] sm:text-xs">
                  Categories
                </dt>
                <dd className="mt-1 font-display text-3xl tabular-nums text-[#141414] sm:text-4xl">
                  {startupsByCategory.length}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#141414]/[0.10] bg-white/80 p-4 shadow-sm backdrop-blur-xl sm:p-5">
                <dt className="text-[10px] uppercase tracking-[0.16em] text-[#78756E] sm:text-xs">
                  Retention
                </dt>
                <dd className="mt-1 font-display text-3xl tabular-nums text-[#141414] sm:text-4xl">
                  100%
                </dd>
              </div>
            </dl>

            <ul className="mt-8 flex flex-wrap gap-2">
              {SERVICES_COVERED.map((service) => (
                <li
                  key={service}
                  className="rounded-full border border-[#141414]/[0.12] bg-white/80 px-3 py-1.5 text-xs text-[#2E2D2A]"
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="roster"
          className="border-t border-[#141414]/[0.08] px-5 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="roster"
              className="text-2xl font-semibold tracking-tight text-[#141414] sm:text-3xl"
            >
              The roster
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C5A55] sm:text-base">
              Organised by category. Open a row for the summary, role, and the
              next useful action.
            </p>

            <StartupsRoster groups={startupsByCategory} />
          </div>
        </section>

        <section className="px-5 pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl border border-orange-500/25 bg-[radial-gradient(ellipse_at_top_left,rgba(249,115,22,0.10),rgba(255,255,255,0.85)_60%)] p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#141414]">
                Want to be on this list?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C5A55]">
                Tell us what you are building. We will reply with the most
                useful next step, whether that is a project or a free teardown.
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#2E2D2A]">
                <li className="inline-flex items-center gap-2">
                  <CheckIcon
                    size={14}
                    className="inline-flex items-center justify-center text-orange-600"
                    aria-hidden="true"
                  />
                  Fixed monthly scope
                </li>
                <li className="inline-flex items-center gap-2">
                  <CheckIcon
                    size={14}
                    className="inline-flex items-center justify-center text-orange-600"
                    aria-hidden="true"
                  />
                  Senior partner lead
                </li>
                <li className="inline-flex items-center gap-2">
                  <CheckIcon
                    size={14}
                    className="inline-flex items-center justify-center text-orange-600"
                    aria-hidden="true"
                  />
                  No hourly billing
                </li>
              </ul>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/meeting"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] px-7 py-3.5 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
              >
                Book a call
                <ArrowUpRightIcon size={16} className="inline-flex items-center justify-center" aria-hidden="true" />
              </Link>
              <Link
                href="/teardown"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#141414]/[0.16] bg-white/75 px-6 py-3.5 text-sm font-medium text-[#141414] transition-colors hover:border-[#141414]/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
              >
                Free teardown
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
