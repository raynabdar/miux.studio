"use client";

import { useCms } from "@/components/cms/cms-provider";
import { SITE, SOCIAL_LINKS } from "@/lib/data";
import { scrollToTop } from "@/lib/smooth-scroll";
import Image from "next/image";
import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    title: "Studio",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/#about" },
      { label: "Work", href: "/#work" },
      { label: "Approach", href: "/#approach" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Brand Design and Identity", href: "/#services" },
      { label: "Web Design", href: "/#services" },
      { label: "Web Development", href: "/#services" },
      { label: "UI/UX Design", href: "/#services" },
      { label: "Ads and Other Campaigns", href: "/#services" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blogs" },
      { label: "Startups", href: "/startups" },
      { label: "Free Website Teardown", href: "/teardown" },
      { label: "Book a Call", href: "/meeting" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Client Terms", href: "/client-terms" },
      { label: "Privacy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
];

export function SiteFooter() {
  const cms = useCms();
  const socials = cms.social.length ? cms.social : SOCIAL_LINKS;

  return (
    <footer
      id="site-footer"
      className="relative overflow-hidden bg-[#F6F5F0] text-[#141414]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(80%_90%_at_18%_120%,rgba(249,115,22,0.22),transparent_62%),radial-gradient(70%_80%_at_82%_130%,rgba(251,146,60,0.18),transparent_64%)]"
      />

      <div className="site-container relative z-10 pt-16 pb-8 sm:pt-20 sm:pb-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.85fr)] lg:gap-16">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 transition-opacity duration-300 hover:opacity-80"
            >
              <Image
                src="/logo.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 object-contain brightness-0"
              />
              <span className="font-brand text-[15px] font-bold tracking-[0.08em] uppercase">
                MIUX STUDIO
              </span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-[#5C5A55] sm:text-[15px]">
              Selective creative studio in Dhaka, engineering brand systems and
              high-converting digital platforms for teams across APAC and the
              UAE.
            </p>
            <p className="mt-3 text-xs font-medium tracking-[0.08em] text-[#5C5A55] uppercase">
              Bangladesh-based — serving APAC and the UAE
            </p>
            <a
              href={`mailto:${SITE.email}`}
              className="mt-4 inline-flex text-sm font-medium text-[#141414] transition-colors duration-300 hover:text-orange-600"
            >
              {SITE.email}
            </a>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/meeting"
                className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-4 py-2.5 text-sm font-semibold text-[#F6F5F0] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#262626]"
              >
                Book a Call
              </Link>
              <div className="flex items-center gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[#141414]/10 bg-white/70 px-3 text-[11px] font-semibold tracking-wide text-[#141414] transition-[transform,border-color,color,background-color] duration-300 hover:-translate-y-0.5 hover:border-orange-500/50 hover:bg-white hover:text-orange-600"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-4"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <h2 className="text-[11px] font-semibold tracking-[0.18em] text-orange-700 uppercase">
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center text-sm text-[#5C5A55] transition-colors duration-300 hover:text-[#141414]"
                      >
                        <span className="relative">
                          {link.label}
                          <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-orange-500 transition-transform duration-300 group-hover:scale-x-100" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#141414]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#78756E]">
            © {SITE.founded}–{new Date().getFullYear()} {SITE.name}. All rights
            reserved.
          </p>
          <button
            type="button"
            onClick={() => scrollToTop()}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#141414]/10 bg-white/70 px-3.5 py-2 text-xs font-semibold text-[#141414] transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-orange-500/45 hover:bg-white sm:self-auto"
          >
            Back to top
          </button>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none mt-8 select-none text-center font-brand text-[clamp(4.5rem,22vw,13.5rem)] leading-[0.8] tracking-[0.04em] text-[#141414]/[0.12]"
        >
          MIUX
        </p>
      </div>
    </footer>
  );
}
