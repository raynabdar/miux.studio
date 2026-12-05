"use client";

import { CompanyCardMarquee } from "@/components/LogoMarquee";
import { Footer, Navbar } from "@/components/site-shell";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import { BlurRevealTitle } from "@/components/ui/blur-reveal-title";
import { BookACallButton } from "@/components/ui/book-a-call-button";
import FadeContent from "@/components/ui/fade-content";
import { FluxPixelBackground } from "@/components/ui/flux-pixel-background";
import type { FolderEntry } from "@/components/ui/folder";
import {
  TypedChars,
  TypewriterSegments,
  WordStagger,
} from "@/components/ui/hero-type";
import ItalicSweepScrollText from "@/components/ui/italic-sweep-scroll-text";
import { ShinyButton } from "@/components/ui/shiny-button";
import type { PublicPlan, PublicTestimonial } from "@/lib/cms/defaults";
import { faqs, projects, STATS } from "@/lib/data";
import { testimonials, type TestimonialItem } from "@/lib/testimonials";
import { useSkipMountAnimation } from "@/lib/use-skip-mount-animation";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";

gsap.registerPlugin(ScrollTrigger);
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Code-split heavy below-the-fold sections & WebGL widgets so initial Hero hydration is instant.
const Folder = dynamic(
  () => import("@/components/ui/folder").then((m) => m.Folder),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-[340px] w-[420px] max-w-[84vw] rounded-3xl bg-orange-500/10"
      />
    ),
  },
);
const TimelineBlock01 = dynamic(
  () => import("@/components/ui/timeline-block-01"),
);
const BentoFeatures = dynamic(() =>
  import("@/components/ui/bento-features").then((m) => m.BentoFeatures),
);
const Pricing = dynamic(() => import("@/components/ui/pricing"));
const Testimonials = dynamic(() => import("@/components/ui/testimonial"));
const FAQs = dynamic(() => import("@/components/ui/faqs-component"));
const InteractiveGrid = dynamic(
  () =>
    import("@/components/ui/interactive-grid").then((m) => m.InteractiveGrid),
  { ssr: false },
);

/* Hydration-safe: framer-motion's useReducedMotion() returns the live value on
   the first client render, which picks different Work markup than the server
   and breaks hydration for reduced-motion visitors. */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

/* ── Helpers ────────────────────────────────────────────────────────── */

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const FOUNDER_AVATARS = testimonials.slice(0, 4);

/* ───────────────────────────────────────────────────────────────────── */
/*  2. HERO (id="home")                                                  */
/* ───────────────────────────────────────────────────────────────────── */

/* ───────────────────────────────────────────────────────────────────── */
/*  2. HERO (id="home")                                                  */
/* ───────────────────────────────────────────────────────────────────── */

const HERO_STATS = [
  { value: `${STATS.founders}+`, label: "Founders & startups" },
  { value: `${STATS.projects}+`, label: "Projects delivered" },
  { value: `${STATS.inHousePercent}%`, label: "In-house team" },
];

function StudioClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "Asia/Dhaka",
        }).format(new Date()),
      );
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums">
      {time ? (
        <time dateTime={new Date().toISOString()}>{time}</time>
      ) : (
        "Dhaka time"
      )}
    </span>
  );
}

function Hero() {
  const panelRef = useRef<HTMLDivElement>(null);
  // Dynamic month: deterministic Dhaka timezone to prevent SSR/client hydration mismatches
  const currentMonth = new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "Asia/Dhaka",
  }).format(new Date());
  const skipEntrance = useSkipMountAnimation();
  const reduceMotion = usePrefersReducedMotion();
  const animateEntrance = !skipEntrance && !reduceMotion;

  return (
    <section
      id="home"
      aria-label="Websites for Brands and Digital Businesses"
      className="relative z-10 w-full overflow-x-clip bg-transparent"
    >
      <div
        ref={panelRef}
        className="relative flex min-h-[100svh] w-full flex-col text-[#141414]"
      >
        {/* Soft ambient warm mist blending the lower semicircular aura seamlessly into #F6F5F0 */}
        <div
          aria-hidden="true"
          className="hero-arc-atmosphere pointer-events-none absolute inset-x-0 -bottom-10 top-[45%] z-0 select-none"
        />

        {/* Feathered semicircular alpha-masked Hero background (zero hard clip line) */}
        <div
          aria-hidden="true"
          className="hero-bg-arc-mask pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
        >
          <FluxPixelBackground areaRef={panelRef} />
        </div>

        {/* Progressive concentric backdrop-blur rings softening the pixel grid along the curved fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] select-none"
        >
          <div className="hero-arc-blur-1 absolute inset-0" />
          <div className="hero-arc-blur-2 absolute inset-0" />
          <div className="hero-arc-blur-3 absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto flex flex-1 w-full max-w-[1150px] flex-col px-4 pt-24 pb-24 sm:px-6 sm:pt-28 sm:pb-36 lg:px-8 lg:pb-44">
          <div className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12">
            <div className="flex w-full max-w-[920px] flex-col items-center text-center">
              {/* Founder Avatars Pill — kept as is */}
              <motion.div
                initial={
                  skipEntrance || reduceMotion ? false : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="mb-5 max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mb-6"
              >
                <Link
                  href="/startups"
                  className="group relative inline-flex w-max flex-row flex-nowrap items-center justify-center gap-2 overflow-hidden rounded-full border border-white/75 bg-white/42 px-2.5 py-1.5 backdrop-blur-2xl backdrop-saturate-[1.85] transition-all duration-300 ease-out hover:border-orange-500/55 hover:bg-white/58 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:gap-3.5 sm:px-4 sm:py-2"
                  style={{
                    boxShadow:
                      "0 14px 36px -14px rgba(234, 88, 12, 0.28), 0 4px 14px -6px rgba(20, 20, 20, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 1px rgba(255, 255, 255, 0.3)",
                  }}
                >
                  <span
                    className="relative z-10 flex shrink-0 -space-x-1.5"
                    aria-hidden="true"
                  >
                    {FOUNDER_AVATARS.map((person, index) => (
                      <span
                        key={person.id}
                        className={cn(
                          "relative grid size-5 place-items-center overflow-hidden rounded-full border-2 border-[#FFFBF5] text-[8px] font-bold text-white transition-transform duration-300 ease-out hover:z-10 hover:scale-110 sm:size-8 sm:text-[10px]",
                          index % 2 === 0
                            ? "bg-gradient-to-br from-orange-500 to-amber-600"
                            : "bg-gradient-to-br from-[#2E2D2A] to-[#141414]",
                        )}
                        style={{
                          zIndex: FOUNDER_AVATARS.length - index,
                          animation: animateEntrance
                            ? `hero-pop-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${(0.26 + index * 0.06).toFixed(3)}s backwards`
                            : undefined,
                        }}
                      >
                        {initialsOf(person.name)}
                      </span>
                    ))}
                  </span>
                  <span className="relative z-10 flex shrink-0 flex-nowrap items-center justify-center gap-x-1.5 whitespace-nowrap text-[9px] font-semibold text-[#141414] min-[390px]:text-[10px] sm:gap-x-2 sm:text-sm">
                    <span className="font-bold tracking-tight">
                      Trusted by {STATS.founders}+ startups and businesses
                    </span>
                    <span
                      className="ml-0.5 inline-flex shrink-0 items-center text-[9px] text-orange-600 sm:text-xs"
                      aria-label="Rated 5 out of 5 stars"
                    >
                      ★★★★★
                    </span>
                  </span>
                </Link>
              </motion.div>

              {/* Live availability — sits directly beneath the Startups & Founders pill */}
              <motion.div
                initial={
                  skipEntrance || reduceMotion ? false : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.16,
                  ease: [0.16, 1, 0.3, 1] as const,
                }}
                className="mb-7 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium select-none text-[#5C5A55] sm:mb-9"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-600" />
                </span>
                <span className="min-w-0">
                  <TypewriterSegments
                    animate={animateEntrance}
                    startDelayMs={300}
                    charSpeedMs={24}
                    segments={[
                      { text: "Taking new projects for " },
                      {
                        text: `'${currentMonth}'`,
                        className: "font-bold text-[#141414]",
                      },
                    ]}
                  />
                </span>
              </motion.div>

              {/* SEO-Optimized Hero Heading */}
              <div className="-my-2 max-w-5xl overflow-hidden px-2 py-3 sm:px-4 lg:-my-4 lg:py-5">
                <motion.h1
                  initial={
                    skipEntrance || reduceMotion ? false : { y: 24, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.75,
                    ease: [0.16, 1, 0.3, 1] as const,
                  }}
                  className="text-balance text-[34px] leading-[0.98] font-bold tracking-[-0.045em] min-[390px]:text-[38px] sm:text-6xl md:text-7xl lg:text-[90px] lg:leading-[0.94]"
                >
                  <span className="sr-only">
                    Websites for Brands &amp; Digital Businesses
                  </span>
                  <span aria-hidden="true" className="block text-[#141414]">
                    <TypedChars
                      text="Websites for Brands"
                      animate={animateEntrance}
                      delay={0.12}
                      stagger={0.024}
                    />
                  </span>
                  <motion.span
                    aria-hidden="true"
                    initial={
                      animateEntrance
                        ? { opacity: 0, y: 14, filter: "blur(10px)" }
                        : false
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{
                      duration: 0.8,
                      delay: 0.46,
                      ease: [0.16, 1, 0.3, 1] as const,
                    }}
                    className="block bg-[linear-gradient(96deg,#141414_0%,#7C2D12_26%,#EA580C_64%,#F97316_100%)] bg-clip-text pb-2 text-transparent"
                  >
                    &amp; Digital Businesses
                  </motion.span>
                </motion.h1>
              </div>

              {/* Subtitle */}
              <motion.p
                initial={
                  skipEntrance || reduceMotion ? false : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14 }}
                className="mt-4 max-w-xl px-2 text-sm font-medium leading-relaxed text-[#4A4640] sm:mt-5 sm:text-lg md:text-xl"
              >
                <WordStagger
                  text="Get a website or custom business website that fulfils your goals and drives sales."
                  animate={animateEntrance}
                  delay={0.92}
                  stagger={0.028}
                />
              </motion.p>

              {/* Action Button — kept as is */}
              <motion.div
                initial={
                  skipEntrance || reduceMotion ? false : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.2,
                  ease: [0.16, 1, 0.3, 1] as const,
                }}
                className="mt-7 flex w-full flex-col items-center justify-center gap-3.5 sm:mt-8 sm:w-auto sm:flex-row"
              >
                <ShinyButton
                  href="/meeting"
                  label="Book a 45-min call"
                  fillColor="#FFFFFF"
                  labelColor="#141414"
                  insetColor="rgba(20, 20, 20, 0.10)"
                  speckleColor="rgba(234, 88, 12, 0.45)"
                  accentColor="#EA580C"
                  accentSoftColor="#FB923C"
                  speckleOpacity={0.35}
                  aria-label="Book a 45-min call — 45-minute discovery call with MIUX STUDIO"
                  title="Schedule a consultation call with MIUX STUDIO"
                  className="group w-full max-w-[280px] shadow-[0_14px_34px_-14px_rgba(234,88,12,0.42)] sm:w-auto"
                >
                  <span className="inline-flex items-center gap-2 text-[#141414]">
                    <span>Book a 45-min call</span>
                    <ArrowUpRightIcon
                      size={18}
                      className="inline-flex shrink-0 items-center justify-center text-orange-600 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </ShinyButton>
              </motion.div>

              {/* Studio location & live Dhaka time — placed after Hero CTA */}
              <motion.div
                initial={
                  skipEntrance || reduceMotion ? false : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.26,
                  ease: [0.16, 1, 0.3, 1] as const,
                }}
                className="mt-4 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#4A4640] select-none"
              >
                <span>Dhaka</span>
                <span aria-hidden="true" className="text-[#141414]/25">
                  ·
                </span>
                <StudioClock />
              </motion.div>
            </div>
          </div>

          <dl className="mx-auto w-full max-w-[760px] rounded-2xl border border-white/75 bg-white/48 backdrop-blur-2xl backdrop-saturate-[1.8] shadow-[0_14px_36px_-18px_rgba(234,88,12,0.32),inset_0_1px_1px_rgba(255,255,255,0.92)]">
            <div className="grid grid-cols-3">
              {HERO_STATS.map((stat, index) => (
                <div
                  key={stat.label}
                  className={cn(
                    "flex flex-col items-center gap-1 px-2 py-4 text-center sm:py-5",
                    index !== 0 && "border-l border-[#141414]/10",
                  )}
                >
                  <dt className="order-2 text-[8px] font-semibold uppercase tracking-[0.06em] text-[#5C5A55] sm:text-[10px] sm:tracking-[0.18em]">
                    {stat.label}
                  </dt>
                  <dd className="order-1 text-xl font-bold tracking-[-0.03em] text-[#141414] tabular-nums sm:text-2xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  3. ABOUT (id="about")                                                */
/* ───────────────────────────────────────────────────────────────────── */

const ABOUT_QUOTE =
  "We are a *creative studio* based in Bangladesh, working with teams across APAC and the UAE. We connect premium visual design with *technical excellence*.";

function About() {
  return (
    <section
      id="about"
      aria-label="About MIUX STUDIO"
      className="relative scroll-mt-[-100svh] bg-[#F6F5F0] py-14 sm:py-24"
    >
      <h2 className="sr-only">About MIUX STUDIO</h2>
      <ItalicSweepScrollText
        text={ABOUT_QUOTE}
        scrollLength="360svh"
        smoothing={0.24}
        blur={0.07}
        className="[--ist-emphasis:#C2410C] max-sm:[--ist-track:auto] max-sm:[--ist-stage:auto] max-sm:[&_.ist-stage]:py-[14vh]"
      />
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  3.5 SERVICES (id="services")                                         */
/* ───────────────────────────────────────────────────────────────────── */

const STUDIO_SERVICES = [
  {
    number: "01",
    title: "Brand Design & Identity",
    description:
      "Comprehensive logo systems, typographic palettes, brand guidelines, and visual language that command market presence.",
  },
  {
    number: "02",
    title: "Web Design & UI/UX",
    description:
      "Conversion-focused product interfaces, wireframes, and design systems crafted for high user retention and seamless journeys.",
  },
  {
    number: "03",
    title: "Web Development",
    description:
      "Ultra-fast Next.js architecture, interactive WebGL shaders, responsive styling, and robust API integrations.",
  },
  {
    number: "04",
    title: "AI Automation & Systems",
    description:
      "Intelligent workflows, API integrations, and automation pipelines designed to eliminate friction and scale output.",
  },
  {
    number: "05",
    title: "Ads & Campaign Strategy",
    description:
      "High-impact digital ad creative, promotional microsites, and performance assets that convert visitors into revenue.",
  },
];

function ServicesSection() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const previewCardRef = useRef<HTMLDivElement | null>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);
  const hoverLeaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVisible = hoveredIndex !== null;

  useEffect(() => {
    const el = previewCardRef.current;
    if (!el) return;
    quickXRef.current = gsap.quickTo(el, "x", {
      duration: 0.62,
      ease: "expo.out",
      force3D: true,
    });
    quickYRef.current = gsap.quickTo(el, "y", {
      duration: 0.62,
      ease: "expo.out",
      force3D: true,
    });
    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      if (hoverLeaveTimerRef.current) clearTimeout(hoverLeaveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = previewCardRef.current;
    if (!el) return;
    gsap.to(el, {
      opacity: isVisible ? 1 : 0,
      scale: isVisible ? 1 : 0.88,
      duration: isVisible ? 0.42 : 0.55,
      ease: "expo.out",
      overwrite: "auto",
      force3D: true,
    });
  }, [isVisible]);

  const handleRowEnter = (index: number) => {
    if (hoverLeaveTimerRef.current) {
      clearTimeout(hoverLeaveTimerRef.current);
      hoverLeaveTimerRef.current = null;
    }
    setHoveredIndex(index);
  };

  const handleRowLeave = () => {
    if (hoverLeaveTimerRef.current) clearTimeout(hoverLeaveTimerRef.current);
    hoverLeaveTimerRef.current = setTimeout(() => {
      setHoveredIndex(null);
    }, 140);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    quickXRef.current?.(e.clientX + 24);
    quickYRef.current?.(e.clientY - 96);
  };

  return (
    <section
      id="services"
      aria-label="Studio Services and Capabilities"
      onMouseMove={handleMouseMove}
      className="relative scroll-mt-24 bg-[#F6F5F0] px-4 pb-16 pt-16 sm:scroll-mt-28 sm:px-5 sm:pb-24 sm:pt-28"
    >
      {/* Floating cursor-following preview card (GSAP quickTo, zero idle rAF) */}
      <div
        ref={previewCardRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 hidden overflow-hidden rounded-xl opacity-0 shadow-2xl will-change-[transform,opacity] lg:block"
      >
        <div className="relative h-[180px] w-[280px] overflow-hidden rounded-xl border border-[#141414]/[0.10] bg-[#ECEAE3]">
          {STUDIO_SERVICES.map((service, index) => {
            const active = hoveredIndex === index;
            return (
              <Image
                key={service.number}
                src={(projects[index] ?? projects[0]).image}
                alt=""
                fill
                sizes="280px"
                className="object-cover transition-all duration-500 ease-out"
                style={{
                  opacity: active ? 1 : 0,
                  transform: active ? "scale(1)" : "scale(1.08)",
                  filter: active ? "none" : "blur(8px)",
                }}
              />
            );
          })}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 to-transparent" />
        </div>
      </div>

      <FadeContent
        effect="fade"
        blur={4}
        duration={0.65}
        ease="power2.out"
        stagger={0.08}
        threshold={0.08}
        className="relative z-10 mx-auto w-full max-w-[1100px]"
      >
        <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-4 text-center sm:mb-14">
          <div>
            <span className="font-display text-sm italic text-orange-700">
              Capabilities
            </span>
            <BlurRevealTitle
              as="h2"
              className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#141414] sm:text-5xl md:text-6xl"
            >
              Our Services
            </BlurRevealTitle>
          </div>
          <p className="max-w-md text-balance text-sm leading-relaxed text-[#5C5A55] sm:text-base">
            Full-spectrum brand identity, web design, and digital engineering
            tailored for ambitious teams.
          </p>
        </div>

        <ol className="border-t border-[#141414]/[0.10]">
          {STUDIO_SERVICES.map((service, index) => {
            const active = hoveredIndex === index;
            return (
              <li
                key={service.number}
                onMouseEnter={() => handleRowEnter(index)}
                onMouseLeave={handleRowLeave}
                className="group relative border-b border-[#141414]/[0.10]"
              >
                <Link
                  href="/work"
                  onFocus={() => handleRowEnter(index)}
                  onBlur={handleRowLeave}
                  className="relative flex items-start gap-4 py-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600 sm:items-center sm:gap-8 sm:py-9"
                >
                  {/* Soft row background highlight on hover */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-2 -inset-x-3 rounded-2xl bg-[#ECEAE3]/75 transition-all duration-300 ease-out sm:-inset-x-5",
                      active ? "scale-100 opacity-100" : "scale-95 opacity-0",
                    )}
                  />

                  <span
                    className={cn(
                      "relative z-10 font-display text-2xl transition-colors duration-300 sm:text-4xl",
                      active ? "text-orange-700" : "text-[#141414]/50",
                    )}
                  >
                    {service.number}
                  </span>
                  <span className="relative z-10 min-w-0 flex-1">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="relative text-xl font-semibold tracking-tight text-[#141414] transition-colors duration-300 group-hover:text-orange-600 sm:text-3xl md:text-4xl">
                        {service.title}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-orange-600 transition-transform duration-300 ease-out",
                            active ? "scale-x-100" : "scale-x-0",
                          )}
                        />
                      </span>
                      <ArrowUpRightIcon
                        aria-hidden="true"
                        size={20}
                        className={cn(
                          "inline-flex shrink-0 items-center justify-center text-orange-600 transition-all duration-300 ease-out",
                          active
                            ? "translate-x-0 translate-y-0 opacity-100"
                            : "-translate-x-2 translate-y-2 opacity-0",
                        )}
                      />
                    </span>
                    <span
                      className={cn(
                        "mt-2 block max-w-xl text-sm leading-relaxed transition-colors duration-300",
                        active ? "text-[#141414]/75" : "text-[#5C5A55]",
                      )}
                    >
                      {service.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </FadeContent>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  4. WORK (id="work") — Interactive Glass Folders + GSAP Alignment     */
/* ───────────────────────────────────────────────────────────────────── */

const WORK_FOLDERS = [
  {
    label: "Brand & Identity",
    brief:
      "Distinctive visual systems, brand architecture, and editorial flagships built to own their category.",
    items: projects.slice(0, 3),
  },
  {
    label: "Web & Product",
    brief:
      "High-converting websites, fintech platforms, and precision product interfaces engineered for growth.",
    items: projects.slice(3, 6),
  },
  {
    label: "WebGL & SaaS",
    brief:
      "Interactive motion systems, custom web applications, and scalable digital experiences.",
    items: projects.slice(6, 10),
  },
];

function Work() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const briefBarRef = useRef<HTMLDivElement | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Smooth GSAP ScrollTrigger: brings all 3 staggered folders into crisp horizontal alignment + glides in the brief
  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) return;

    const slots = cardSlotRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (slots.length === 0) return;

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    const ctx = gsap.context(() => {
      const initialOffsets = isDesktop
        ? [
            { y: 12, rotation: -4.5, scale: 0.95 },
            { y: 78, rotation: 3.5, scale: 0.93 },
            { y: 142, rotation: -3.5, scale: 0.91 },
          ]
        : [
            { y: 24, rotation: -2.5, scale: 0.96 },
            { y: 40, rotation: 2.2, scale: 0.95 },
            { y: 56, rotation: -2, scale: 0.94 },
          ];

      slots.forEach((slot, idx) => {
        const startPose = initialOffsets[idx % initialOffsets.length];
        gsap.set(slot, {
          y: startPose.y,
          rotation: startPose.rotation,
          scale: startPose.scale,
          force3D: true,
        });
      });

      if (briefBarRef.current) {
        gsap.set(briefBarRef.current, { opacity: 0, y: 20, force3D: true });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: "top 85%",
          end: "center 52%",
          scrub: 1.15,
        },
      });

      tl.to(
        slots,
        {
          y: 0,
          rotation: 0,
          scale: 1,
          stagger: 0.08,
          ease: "power2.out",
          force3D: true,
        },
        0,
      );

      if (briefBarRef.current) {
        tl.to(
          briefBarRef.current,
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            force3D: true,
          },
          0.35,
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Selected work"
      className="relative scroll-mt-24 overflow-x-clip bg-[#F6F5F0] pb-16 pt-16 sm:scroll-mt-28 sm:pb-24 sm:pt-20"
    >
      <FadeContent
        effect="fade"
        blur={4}
        duration={0.65}
        ease="power2.out"
        stagger={0.08}
        threshold={0.08}
        className="relative z-10 mx-auto mb-14 flex w-full max-w-[1180px] flex-col items-center gap-4 px-5 text-center sm:mb-20"
      >
        <div className="flex flex-col items-center">
          <span className="font-display text-sm italic text-orange-700">
            01 — Selected
          </span>
          <div className="relative mt-2 inline-flex items-start justify-center">
            <BlurRevealTitle
              as="h2"
              className="text-3xl font-bold tracking-[-0.06em] text-[#141414] sm:text-5xl md:text-6xl"
            >
              Our Work
            </BlurRevealTitle>
            {/* Top sticker badge showing total number of projects */}
            <span
              aria-label={`${projects.length} projects`}
              className="ml-2 -mt-2 inline-flex -rotate-6 items-center gap-1.5 rounded-full border border-white/85 bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-3 py-1 text-[11px] font-bold tracking-[0.04em] text-white shadow-[0_10px_24px_-8px_rgba(234,88,12,0.55)] sm:-mt-3 sm:ml-3 sm:px-3.5 sm:py-1.5 sm:text-xs"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-white"
              />
              {projects.length} Projects
            </span>
          </div>
        </div>

        {/* Work brief & description */}
        <p className="max-w-2xl text-balance text-sm leading-relaxed text-[#4A4640] sm:text-base md:text-lg">
          A curated archive of brand identities, high-converting websites, and
          custom digital products crafted for ambitious founders across APAC and
          the UAE. Click any folder to fan out its projects and jump straight
          into a case study.
        </p>

        <Link
          href="/work"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[#5C5A55] transition-colors hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
        >
          All case studies
          <ArrowUpRightIcon
            aria-hidden="true"
            size={16}
            className="inline-flex items-center justify-center transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </FadeContent>

      {/* Bigger interactive folders that glide into horizontal alignment on scroll */}
      <div
        ref={gridRef}
        className="relative z-10 mx-auto grid w-full max-w-[1340px] grid-cols-1 items-start gap-16 px-4 pt-12 sm:px-6 lg:grid-cols-3 lg:gap-8 lg:pt-16"
      >
        {WORK_FOLDERS.map((group, index) => {
          const isFolderOpen = openIndex === index;
          const folderItems: FolderEntry[] = group.items.map((project) => ({
            title: project.title,
            image: project.image,
            alt: project.description,
            href: `/work/${project.slug}`,
            rating: 5,
          }));

          return (
            <div
              key={group.label}
              ref={(el) => {
                cardSlotRefs.current[index] = el;
              }}
              className={cn(
                "relative flex flex-col items-center text-center will-change-transform",
                isFolderOpen ? "z-30" : "z-10",
              )}
            >
              <div className="flex min-h-[280px] items-end justify-center pt-10 sm:min-h-[320px] sm:pt-14">
                <div className="origin-center scale-[0.82] sm:scale-95 xl:scale-100">
                  <Folder
                    label={group.label}
                    items={folderItems}
                    open={isFolderOpen}
                    onOpenChange={(next) =>
                      setOpenIndex(
                        next ? index : openIndex === index ? null : openIndex,
                      )
                    }
                    mode="flap"
                    variant="glass"
                    layout="spread"
                    color="#f97316"
                    paperColor="#fffdfc"
                    tabPosition="right"
                    openOn="click"
                    size={2.65}
                    speed={0.72}
                    peek
                    theme="light"
                  />
                </div>
              </div>

              <div className="mt-6 max-w-[320px] px-2">
                <h3 className="text-base font-bold tracking-tight text-[#141414] sm:text-lg">
                  {group.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C5A55] sm:text-sm">
                  {group.brief}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smooth aligned brief bar revealed once all folders settle horizontally */}
      <div
        ref={briefBarRef}
        className="relative z-10 mx-auto mt-12 w-full max-w-[1100px] px-5 sm:mt-16"
      >
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#141414]/10 bg-white/65 px-6 py-5 text-center backdrop-blur-xl sm:flex-row sm:px-8 sm:text-left">
          <div className="max-w-2xl">
            <span className="text-[11px] font-bold tracking-[0.14em] text-orange-600 uppercase">
              Studio Brief
            </span>
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#141414]/85 sm:text-base">
              Every project pairs strategy, visual identity, and production code
              under one roof — designed to turn visitors into customers from day
              one.
            </p>
          </div>
          <Link
            href="/work"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-bold tracking-wide text-[#FFFBF5] transition-colors duration-300 hover:bg-orange-600 sm:text-sm"
          >
            <span>Explore all {projects.length} projects</span>
            <ArrowUpRightIcon
              aria-hidden="true"
              size={15}
              className="inline-flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  4.2 APPROACH (id="approach")                                         */
/* ───────────────────────────────────────────────────────────────────── */

function ApproachSection() {
  return (
    <section
      id="approach"
      aria-label="Studio Approach and Methodology"
      className="relative scroll-mt-24 bg-[#F6F5F0] py-12 sm:scroll-mt-28 sm:py-20"
    >
      <TimelineBlock01 />
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  4.5 STATS (Orange Bento Features)                                    */
/* ───────────────────────────────────────────────────────────────────── */

function Stats() {
  return (
    <section
      aria-label="Studio capabilities"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 680px" }}
      className="relative bg-[#F6F5F0] py-14 sm:py-22 px-3 sm:px-5 overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-[1150px]">
        <BentoFeatures as="div" accent="#f97316" />
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  5. PRICING (Imported from @/components/ui/pricing)                   */
/* ───────────────────────────────────────────────────────────────────── */

/* ───────────────────────────────────────────────────────────────────── */
/*  6. TESTIMONIALS (Imported from @/components/ui/testimonial)          */
/* ───────────────────────────────────────────────────────────────────── */

/* ───────────────────────────────────────────────────────────────────── */
/*  7. FAQ (Imported from @/components/ui/faqs-component)                */
/* ───────────────────────────────────────────────────────────────────── */

/* ───────────────────────────────────────────────────────────────────── */
/*  8. FINAL CTA                                                         */
/* ───────────────────────────────────────────────────────────────────── */

function FinalCTA() {
  return (
    <section
      id="final-cta"
      aria-label="Let’s talk about your project"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 460px" }}
      className="relative flex min-h-[420px] w-full scroll-mt-24 items-center justify-center overflow-hidden bg-[#F6F5F0] px-5 py-20 text-[#141414] sm:min-h-[520px] sm:scroll-mt-28 sm:py-28"
    >
      <InteractiveGrid cellSize={44} className="text-[#f97316]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-[#F6F5F0] via-[#F6F5F0]/80 to-transparent sm:h-36"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-[#F6F5F0] to-transparent"
      />
      <FadeContent
        effect="fade"
        blur={4}
        duration={0.65}
        ease="power2.out"
        stagger={0.08}
        threshold={0.08}
        className="pointer-events-none relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center"
      >
        <BlurRevealTitle
          as="h2"
          className="text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.05em] text-[#141414] sm:text-5xl md:text-6xl"
        >
          Let’s Talk About Your Project
        </BlurRevealTitle>
        <p className="mt-4 max-w-md text-pretty text-sm leading-relaxed text-[#5C5A55] sm:text-base">
          A focused 45-minute call to see if we’re a good fit. No pressure. Just
          clarity.
        </p>
        <div className="pointer-events-auto mt-8 flex w-full justify-center">
          <BookACallButton
            href="/meeting"
            ariaLabel="Book a 45-minute discovery call with MIUX STUDIO"
            title="Book a 45-min call with MIUX STUDIO"
            className="w-full max-w-[280px] sm:w-auto"
          />
        </div>
      </FadeContent>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  MAIN PAGE EXPORT                                                     */
/* ───────────────────────────────────────────────────────────────────── */

function StickyHalfMoonBlur() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let shown = false;
    const onScroll = () => {
      // Only activate after scrolling past the hero section so blur never hides the hero section
      const next = window.scrollY > 520;
      if (next !== shown) {
        shown = next;
        setVisible(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 z-40 hidden sm:block w-full max-w-[850px] h-20 overflow-hidden select-none transform-gpu will-change-[opacity] transition-opacity duration-500",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="w-full h-[200%] rounded-t-[100%] backdrop-blur-xl [mask-image:radial-gradient(ellipse_100%_100%_at_bottom,black_35%,transparent_96%)]" />
    </div>
  );
}

export default function HomeContent({
  plans,
  testimonials: testimonialRows,
}: {
  plans: PublicPlan[];
  testimonials: PublicTestimonial[];
}) {
  const cmsPlans = plans.map((plan) => ({
    name: plan.name,
    description: plan.description,
    price: plan.price,
    yearlyPrice: plan.yearlyPrice,
    popular: plan.recommended,
    features: plan.features.map((text) => ({ text })),
    includes: plan.includes,
  }));
  const cmsTestimonials: TestimonialItem[] = testimonialRows.map(
    (item, index) => ({
      id: `cms-${index}`,
      quote: item.quote,
      name: item.author,
      handle: "",
      role: item.role,
      company: item.company,
      website: item.websiteUrl ?? "",
      profileUrl: item.websiteUrl ?? "",
    }),
  );

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#141414]">
      <Navbar />
      <main>
        <Hero />
        <CompanyCardMarquee />
        <About />
        <ServicesSection />
        <Work />
        <ApproachSection />
        <FadeContent
          effect="fade"
          blur={4}
          duration={0.65}
          ease="power2.out"
          threshold={0.08}
        >
          <Stats />
        </FadeContent>
        <Pricing plans={cmsPlans} />
        <Testimonials items={cmsTestimonials} />
        <FadeContent
          effect="fade"
          blur={4}
          duration={0.65}
          ease="power2.out"
          threshold={0.08}
        >
          <FAQs items={faqs} />
        </FadeContent>
        <FinalCTA />
      </main>
      <Footer />

      {/* Sticky half-moon shape rounded blur: hidden on Hero section, active while scrolling below */}
      <StickyHalfMoonBlur />
    </div>
  );
}
