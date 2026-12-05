"use client";

import CardNav, { type CardNavItem, type CardNavLink } from "@/components/ui/card-nav";
import PrismSilkFooter, { type PrismSilkSocialIcon } from "@/components/ui/prism-silk-footer";
import { SITE, SOCIAL_LINKS } from "@/lib/data";
import { useCms } from "@/components/cms/cms-provider";
import { scrollToTarget } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

/* ─── Navbar (CardNav) ──────────────────────────────────────────────── */

export function Navbar({ heroNight = false }: { heroNight?: boolean } = {}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          setScrolled((prev) => (prev ? y > 20 : y > 50));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const items: CardNavItem[] = useMemo(
    () => [
      {
        label: "Studio",
        description: "Who we are, what we craft, and how we partner.",
        links: [
          { label: "Home", href: isHomePage ? "#home" : "/#home" },
          { label: "About", href: isHomePage ? "#about" : "/#about" },
          { label: "Services", href: isHomePage ? "#services" : "/#services" },
        ],
      },
      {
        label: "Showcase",
        description: "Selected case studies, our sprint method, and plans.",
        links: [
          { label: "Work", href: isHomePage ? "#work" : "/#work" },
          { label: "Approach", href: isHomePage ? "#approach" : "/#approach" },
          { label: "Pricing", href: isHomePage ? "#pricing" : "/#pricing" },
        ],
      },
      {
        label: "Connect",
        description: "Explore teardowns, book a call, or reach out directly.",
        links: [
          { label: "Website Teardown", href: "/teardown" },
          { label: "Book a Call", href: "/meeting" },
          { label: "Contact", href: "/contact" },
        ],
      },
    ],
    [isHomePage],
  );

  const handleLinkClick = useCallback(
    (
      link: CardNavLink,
      _item: CardNavItem,
      event: ReactMouseEvent<HTMLElement>,
    ) => {
      if (!isHomePage || !link.href?.startsWith("#")) return;
      event.preventDefault();
      const id = link.href.slice(1);
      const el = document.getElementById(id);
      if (el) {
        scrollToTarget(el, 1.65);
      }
    },
    [isHomePage],
  );

  return (
    <header className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] -translate-x-1/2">
      <CardNav
        logo={
          <span className="inline-flex h-full items-center gap-2">
            <Image
              src="/logo.png"
              alt="MIUX STUDIO"
              width={28}
              height={28}
              priority
              className="h-7 w-7 shrink-0 object-contain brightness-0"
            />
            <span className="font-brand font-bold whitespace-nowrap text-[13px] leading-none tracking-[0.08em] uppercase [text-shadow:0_0_0.65px_currentColor] sm:text-[15px]">
              MIUX STUDIO
            </span>
          </span>
        }
        logoAlt="MIUX STUDIO"
        logoHref="/"
        items={items}
        cta={{ label: "Book a Call", href: "/meeting" }}
        cardEffect="fade"
        openOn="click"
        surface="glass"
        stagger={0.12}
        bounce={0.2}
        menuLabel={false}
        speed={0.6}
        cardHeight={176}
        maxWidth={scrolled ? 760 : 960}
        intro
        theme={heroNight && isHomePage && !scrolled ? "dark" : "light"}
        linkComponent={Link}
        onLinkClick={handleLinkClick}
        ariaLabel="Primary navigation"
      />
    </header>
  );
}

/* ─── Footer ────────────────────────────────────────────────────────── */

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
      { label: "Book a Call", href: "/meeting", badge: "45 min" },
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

const SOCIAL_ICON_BY_LABEL: Record<string, PrismSilkSocialIcon> = {
  X: "x",
  Instagram: "instagram",
  LinkedIn: "linkedin",
  Facebook: "facebook",
};

export function Footer({ transparent = false }: { transparent?: boolean } = {}) {
  const cms = useCms();
  const socials = (cms.social.length ? cms.social : SOCIAL_LINKS).flatMap(
    ({ label, href }) => {
      const icon = SOCIAL_ICON_BY_LABEL[label];
      return icon ? [{ icon, href, label }] : [];
    },
  );

  return (
    <PrismSilkFooter
      id="site-footer"
      name="MIUX STUDIO"
      brandHref="/"
      interactive={false}
      className={cn(
        "[&_.psf-logo]:![font-family:var(--font-forcen),'Forcen',sans-serif] [&_.psf-logo]:!font-black [&_.psf-logo]:!text-[#0d0d0d] [&_.psf-logo]:!text-[22px] sm:[&_.psf-logo]:!text-[24px] [&_.psf-logo]:!tracking-[0.05em] [&_.psf-logo]:![text-shadow:0_0_0.9px_currentColor]",
        "[&_.psf-stage]:!min-h-[160px] sm:[&_.psf-stage]:!min-h-[250px] lg:[&_.psf-stage]:!min-h-[360px]",
        "[&_.psf-word]:!opacity-100 [&_.psf-word]:![font-family:var(--font-forcen),'Forcen',sans-serif] [&_.psf-word]:!font-black [&_.psf-word]:![background-image:none] [&_.psf-word]:!text-[#0e0e0e] [&_.psf-word]:![-webkit-text-stroke:1.5px_#0e0e0e] sm:[&_.psf-word]:![-webkit-text-stroke:2.5px_#0e0e0e] [&_.psf-word]:![mask-image:linear-gradient(to_bottom,#000_0%,#000_78%,rgba(0,0,0,0.72)_100%)] [&_.psf-word]:!leading-[0.88] [&_.psf-word]:!tracking-[0.02em] [&_.psf-word]:![font-size:clamp(54px,23.5cqi,330px)] [&_.psf-word]:!px-2 [&_.psf-word]:!max-w-full [&_.psf-word]:!text-center",
        transparent &&
          "!bg-transparent [&_.psf-canvas]:hidden [&_.psf-fallback]:hidden",
      )}
      logo={
        <Image
          src="/logo.png"
          alt=""
          width={28}
          height={28}
          className="h-7 w-7 shrink-0 object-contain brightness-0"
        />
      }
      tagline="Selective creative studio in Dhaka, engineering brand systems and high-converting digital platforms for teams across APAC and the UAE."
      location="Bangladesh-based — serving APAC and the UAE"
      email="hello@miux.studio"
      cta={{ label: "Book a Call", href: "/meeting" }}
      wordmark="MIUX"
      columns={FOOTER_COLUMNS}
      socials={socials}
      copyright={`© ${SITE.founded}–${new Date().getFullYear()} ${SITE.name.toUpperCase()}. All rights reserved.`}
      credit={null}
      preset="ember"
      palette={{
        paperTop: "#F6F5F0",
        ink: "#141414",
        muted: "#5C5A55",
        line: "rgba(20, 20, 20, 0.12)",
      }}
      grain={0}
      maxWidth="1200px"
      fontFamily="var(--font-borscha), ui-sans-serif, system-ui, sans-serif"
      stageMinHeight="380px"
    />
  );
}
