"use client";

import { setSmoothScrollEnabled } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

const MotionLink = motion.create(Link);

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Approach", href: "#approach" },
  { label: "Pricing", href: "#pricing" },
] as const;

/**
 * Backup of the original pill Navbar component.
 */
export function NavbarBackup({ heroNight = false }: { heroNight?: boolean } = {}) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [overHero, setOverHero] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const overHeroNight = Boolean(heroNight && isHomePage && overHero);

  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const getHref = useCallback(
    (hash: string) => (isHomePage ? hash : `/${hash}`),
    [isHomePage],
  );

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

  useEffect(() => {
    if (!isHomePage) return;

    let ticking = false;
    let cachedSections: Array<{ navId: string; top: number }> = [];
    let cachedHeroBottom = 0;
    let cachedPricingEnd = Number.POSITIVE_INFINITY;
    let cachedViewportOffset = 0;

    const updateLayoutCache = () => {
      const scrollY = window.scrollY;
      cachedViewportOffset = window.innerHeight * 0.38;
      const homeEl = document.getElementById("home");
      cachedHeroBottom = homeEl ? homeEl.getBoundingClientRect().bottom + scrollY : 0;

      const sections = [
        { id: "home", navId: "home" },
        { id: "about", navId: "about" },
        { id: "services", navId: "services" },
        { id: "work", navId: "work" },
        { id: "approach", navId: "approach" },
        { id: "pricing", navId: "pricing" },
      ] as const;

      cachedSections = [];
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el) {
          cachedSections.push({ navId: s.navId, top: el.offsetTop });
        }
      }

      const pricing = document.getElementById("pricing");
      cachedPricingEnd = pricing
        ? pricing.offsetTop - 100 + pricing.offsetHeight
        : Number.POSITIVE_INFINITY;
    };

    const measure = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const nextOverHero = cachedHeroBottom - scrollY > 80;
      setOverHero((prev) => (prev === nextOverHero ? prev : nextOverHero));

      const viewportPoint = scrollY + cachedViewportOffset;
      let matched = "home";
      for (const s of cachedSections) {
        if (viewportPoint >= s.top - 120) {
          matched = s.navId;
        }
      }

      if (viewportPoint >= cachedPricingEnd) {
        matched = "";
      }

      setActiveSection((prev) => (prev === matched ? prev : matched));
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(measure);
    };

    const handleResize = () => {
      updateLayoutCache();
      handleScroll();
    };

    updateLayoutCache();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    measure();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [isHomePage]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(e.target as Node)
      ) {
        setMobileOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("click", onClickOutside, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClickOutside, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setSmoothScrollEnabled(!mobileOpen);
    return () => {
      if (mobileOpen) setSmoothScrollEnabled(true);
    };
  }, [mobileOpen]);

  const handleLinkClick = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
      if (!isHomePage) return;
      e.preventDefault();
      const id = href.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
      setActiveSection(id);
      setMobileOpen(false);
    },
    [isHomePage],
  );

  return (
    <header
      ref={navRef}
      className={cn(
        "fixed left-1/2 top-4 z-50 -translate-x-1/2 w-[calc(100%-2rem)] transition-[max-width,transform] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]",
        scrolled ? "max-w-[760px] translate-y-0.5" : "max-w-[960px] translate-y-0",
      )}
    >
      <nav
        className={cn(
          "relative overflow-hidden rounded-full border py-2.5 px-4 sm:px-6 transition-[border-color,background-color,box-shadow] duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)]",
          overHeroNight ? "border-[#F6F5F0]/[0.18]" : "border-[#141414]/[0.10]",
        )}
        style={{
          backgroundColor: overHeroNight
            ? "rgba(20, 20, 20, 0.42)"
            : scrolled
              ? "rgba(246, 245, 240, 0.82)"
              : "rgba(255, 255, 255, 0.62)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className={cn(
              "group flex items-center shrink-0 whitespace-nowrap font-semibold tracking-tight",
              overHeroNight ? "text-[#F6F5F0]" : "text-[#141414]",
            )}
          >
            {!logoError ? (
              <Image
                src="/logo.png"
                alt="Miux Studio"
                width={32}
                height={32}
                priority
                onError={() => setLogoError(true)}
                className={cn(
                  "h-8 w-8 object-contain brightness-0",
                  overHeroNight && "invert",
                )}
              />
            ) : (
              <span>miux studio</span>
            )}
          </Link>

          <div className="hidden shrink-0 items-center gap-1 md:flex" role="navigation">
            {NAV_LINKS.map((link) => {
              const sectionId = link.href.replace("#", "");
              const isActive = isHomePage && activeSection === sectionId;
              return (
                <a
                  key={link.label}
                  href={getHref(link.href)}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={cn(
                    "relative inline-flex items-center justify-center rounded-full px-3.5 sm:px-4 py-1.5 text-sm font-medium",
                    isActive ? "text-[#141414]" : "text-[#5C5A55] hover:text-[#141414]",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-highlight-backup"
                      className="absolute inset-0 rounded-full border border-orange-500/35 bg-transparent backdrop-blur-md"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </div>

          <Link
            href="/start"
            className="hidden md:inline-flex items-center justify-center rounded-full bg-gradient-to-r from-orange-500/85 via-orange-600/85 to-amber-500/85 backdrop-blur-md border border-white/30 h-9 px-5 text-xs sm:text-sm font-semibold text-white"
          >
            Get Started
          </Link>

          <button
            ref={hamburgerRef}
            type="button"
            className="flex size-11 items-center justify-center md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div ref={menuRef} className="mt-2 rounded-3xl border p-5 md:hidden">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={getHref(link.href)}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="block rounded-2xl px-4 py-3 text-base font-medium"
              >
                {link.label}
              </a>
            ))}
            <MotionLink href="/start" className="mt-4 block rounded-full py-3.5 text-center text-sm font-semibold text-white">
              Get Started
            </MotionLink>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
