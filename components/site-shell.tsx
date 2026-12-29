"use client";

import CardNav, { type CardNavItem, type CardNavLink } from "@/components/ui/card-nav";
import { SiteFooter } from "@/components/site-footer";
import { scrollToTarget } from "@/lib/smooth-scroll";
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

export function Footer() {
  return <SiteFooter />;
}
