"use client";

import { BookACallButton } from "@/components/ui/book-a-call-button";
import { InteractiveGrid } from "@/components/ui/interactive-grid";
import { ProjectDeck, type DeckProject } from "@/components/ui/project-deck";
import { CompanyCardMarquee } from "@/components/LogoMarquee";
import { Footer, Navbar } from "@/components/site-shell";
import { ShaderBackground } from "@/components/ui/shader-background";
import { BlurRevealTitle } from "@/components/ui/blur-reveal-title";
import { BentoFeatures } from "@/components/ui/bento-features";
import { CareersValues } from "@/components/ui/careers-values";
import FAQs from "@/components/ui/faqs-component";
import { TypedChars, TypewriterSegments, WordStagger } from "@/components/ui/hero-type";
import Pricing from "@/components/ui/pricing";
import { TextLoop } from "@/components/ui/text-loop";
import { ShinyButton } from "@/components/ui/shiny-button";
import ItalicSweepScrollText from "@/components/ui/italic-sweep-scroll-text";
import Testimonials from "@/components/ui/testimonial";
import { faqs, projects, STATS } from "@/lib/data";
import { testimonials, type TestimonialItem } from "@/lib/testimonials";
import type { PublicPlan, PublicTestimonial } from "@/lib/cms/defaults";
import { cn } from "@/lib/utils";
import { useSkipMountAnimation } from "@/lib/use-skip-mount-animation";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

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
    <span className="tabular-nums text-[#5C5A55]">
      {time ? (
        <time dateTime={new Date().toISOString()}>{time}</time>
      ) : (
        "Dhaka time"
      )}
    </span>
  );
}

function Hero() {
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
      className="relative w-full overflow-hidden bg-[#F6F5F0] text-[#141414]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <ShaderBackground className="absolute inset-0" />
      </div>
      {/* Keeps the copy field calm over the moving colour and matches the site's warm off-white / stone palette. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(246,245,240,0.88)_0%,rgba(236,234,227,0.62)_50%,rgba(246,245,240,0.35)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F6F5F0] via-[#F6F5F0]/70 to-transparent"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1150px] flex-col px-4 pt-24 pb-6 sm:px-6 sm:pt-28 sm:pb-8 lg:px-8">
        <div className="flex flex-1 flex-col items-center justify-center py-8 sm:py-12">
          <div className="flex w-full max-w-[920px] flex-col items-center text-center">
            {/* Founder Avatars Pill — matching Navbar liquid glass */}
            <motion.div
              initial={skipEntrance || reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mb-5 max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mb-6"
            >
              <Link
                href="/startups"
                className="group relative inline-flex w-max flex-row flex-nowrap items-center justify-center gap-2 overflow-hidden rounded-full border border-[#141414]/10 bg-white/55 px-2.5 py-1.5 backdrop-blur-xl transition-all duration-300 ease-out hover:border-orange-500/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:gap-3.5 sm:px-4 sm:py-2"
                style={{
                  boxShadow:
                    "0 12px 32px -24px rgba(20, 20, 20, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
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
                        "relative grid size-5 place-items-center overflow-hidden rounded-full border-2 border-[#F6F5F0] text-[8px] font-semibold text-white transition-transform duration-300 ease-out hover:z-10 hover:scale-110 sm:size-8 sm:text-[10px]",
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
                <span className="relative z-10 flex shrink-0 flex-nowrap items-center justify-center gap-x-1.5 whitespace-nowrap text-[9px] font-medium text-[#141414] min-[390px]:text-[10px] sm:gap-x-2 sm:text-sm">
                  <span className="font-semibold tracking-tight">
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
              initial={skipEntrance || reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.16, 1, 0.3, 1] as const,
              }}
              className="mb-7 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs select-none text-[#5C5A55] sm:mb-9"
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
                      className: "font-semibold text-[#141414]",
                    },
                  ]}
                />
              </span>
            </motion.div>

            {/* SEO-Optimized Hero Heading. Padding + matching negative margin
                enlarge the clip box so tight leading and negative tracking never
                shave glyph edges. */}
            <div className="-my-2 max-w-5xl overflow-hidden px-2 py-3 sm:px-4 lg:-my-4 lg:py-5">
              <motion.h1
                initial={skipEntrance || reduceMotion ? false : { y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.75,
                  ease: [0.16, 1, 0.3, 1] as const,
                }}
                className="text-balance text-[34px] leading-[0.98] font-semibold tracking-[-0.05em] min-[390px]:text-[38px] sm:text-6xl md:text-7xl lg:text-[90px] lg:leading-[0.94]"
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
                  className="block bg-[linear-gradient(96deg,#141414_0%,#7C2D12_28%,#EA580C_62%,#C2410C_100%)] bg-clip-text pb-2 text-transparent"
                >
                  &amp; Digital Businesses
                </motion.span>
              </motion.h1>
            </div>

            {/* Subtitle */}
            <motion.p
              initial={skipEntrance || reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14 }}
              className="mt-4 max-w-xl px-2 text-sm font-normal leading-relaxed text-[#5C5A55] sm:mt-5 sm:text-lg md:text-xl"
            >
              <WordStagger
                text="Get a website or custom business website that fulfils your goals and drives sales."
                animate={animateEntrance}
                delay={0.92}
                stagger={0.028}
              />
            </motion.p>

            {/* Action Button */}
            <motion.div
              initial={skipEntrance || reduceMotion ? false : { opacity: 0, y: 12 }}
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
                aria-label="Book a 45-min call — 45-minute discovery call with Miux Studio"
                title="Schedule a consultation call with Miux Studio"
                className="group w-full max-w-[280px] shadow-[0_14px_34px_-16px_rgba(234,88,12,0.32)] sm:w-auto"
              >
                <span className="inline-flex items-center gap-2 text-[#141414]">
                  <span>Book a 45-min call</span>
                  <ArrowUpRight
                    className="size-[18px] shrink-0 text-orange-600 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </ShinyButton>
            </motion.div>

            {/* Studio location & live Dhaka time — placed after Hero CTA */}
            <motion.div
              initial={skipEntrance || reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.26,
                ease: [0.16, 1, 0.3, 1] as const,
              }}
              className="mt-4 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#5C5A55] select-none"
            >
              <span>Dhaka</span>
              <span aria-hidden="true" className="text-[#141414]/25">
                ·
              </span>
              <StudioClock />
            </motion.div>
          </div>
        </div>

        <dl className="mx-auto w-full max-w-[760px] border-t border-[#141414]/10">
          <div className="grid grid-cols-3">
            {HERO_STATS.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "flex flex-col items-center gap-1 px-2 py-4 text-center sm:py-5",
                  index !== 0 && "border-l border-[#141414]/10",
                )}
              >
                <dt className="order-2 text-[8px] font-medium uppercase tracking-[0.06em] text-[#5C5A55] sm:text-[10px] sm:tracking-[0.18em]">
                  {stat.label}
                </dt>
                <dd className="order-1 text-xl font-semibold tracking-[-0.03em] text-[#141414] tabular-nums sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </div>
        </dl>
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
      aria-label="About Miux Studio"
      className="relative scroll-mt-[-100svh] bg-[#F6F5F0] py-14 sm:py-24"
    >
      <h2 className="sr-only">About Miux Studio</h2>
      <ItalicSweepScrollText
        text={ABOUT_QUOTE}
        scrollLength="360svh"
        smoothing={0.24}
        blur={0.07}
        className="[--ist-emphasis:#C2410C] max-sm:[--ist-track:auto] max-sm:[--ist-stage:auto] max-sm:[&_.ist-stage]:py-[14vh]"
        footer={
          <div
            className="mt-7 flex items-center justify-center -space-x-2 sm:mt-9"
            aria-label="Studio founders"
          >
            {FOUNDER_AVATARS.slice(0, 3).map((person, index) => (
              <span
                key={person.id}
                title={person.name}
                className={cn(
                  "relative grid size-7 place-items-center overflow-hidden rounded-full border-2 border-[#F6F5F0] text-[10px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(20,20,20,0.32)] sm:size-8 sm:text-[11px]",
                  index % 2 === 0
                    ? "bg-gradient-to-br from-orange-500 to-amber-600"
                    : "bg-gradient-to-br from-[#2E2D2A] to-[#141414]",
                )}
                style={{ zIndex: 3 - index }}
              >
                {initialsOf(person.name)}
              </span>
            ))}
          </div>
        }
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
  const smoothPositionRef = useRef({ x: 0, y: 0 });
  const targetPositionRef = useRef({ x: 0, y: 0 });
  const isVisible = hoveredIndex !== null;

  useEffect(() => {
    if (!isVisible) {
      if (previewCardRef.current) {
        const { x, y } = smoothPositionRef.current;
        previewCardRef.current.style.transform = `translate3d(${x + 24}px, ${y - 96}px, 0) scale(0.8)`;
      }
      return;
    }
    let rafId = 0;
    const lerp = (start: number, end: number, factor: number) =>
      start + (end - start) * factor;

    const animate = () => {
      const nextX = lerp(smoothPositionRef.current.x, targetPositionRef.current.x, 0.15);
      const nextY = lerp(smoothPositionRef.current.y, targetPositionRef.current.y, 0.15);
      smoothPositionRef.current = { x: nextX, y: nextY };
      if (previewCardRef.current) {
        previewCardRef.current.style.transform = `translate3d(${nextX + 24}px, ${nextY - 96}px, 0) scale(1)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    targetPositionRef.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <section
      id="services"
      aria-label="Studio Services and Capabilities"
      onMouseMove={handleMouseMove}
      className="relative scroll-mt-24 bg-[#F6F5F0] px-4 pb-16 pt-16 sm:scroll-mt-28 sm:px-5 sm:pb-24 sm:pt-28"
    >
      {/* Floating cursor-following preview card (desktop pointer hover) */}
      <div
        ref={previewCardRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 hidden overflow-hidden rounded-xl shadow-2xl will-change-[transform,opacity] lg:block"
        style={{
          opacity: isVisible ? 1 : 0,
          transition:
            "opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.06s linear",
        }}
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
                  transform: active ? "scale(1)" : "scale(1.1)",
                  filter: active ? "none" : "blur(10px)",
                }}
              />
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1100px]">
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
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="group relative border-b border-[#141414]/[0.10]"
              >
                <Link
                  href="/work"
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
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
                      <ArrowUpRight
                        aria-hidden="true"
                        className={cn(
                          "size-5 shrink-0 text-orange-600 transition-all duration-300 ease-out",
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
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  4. WORK (id="work") — Continuous scroll flow                         */
/* ───────────────────────────────────────────────────────────────────── */

const DECK_ACCENTS = ["#EA580C", "#1F57C3", "#7A1C1C", "#1D6B45"] as const;

function Work() {
  const deckProjects: DeckProject[] = projects.slice(0, 4).map((project, idx) => ({
    name: project.title,
    summary: project.description,
    url: `/work/${project.slug}`,
    display: project.category,
    image: project.image,
    accent: DECK_ACCENTS[idx % DECK_ACCENTS.length],
  }));

  return (
    <section
      id="work"
      aria-label="Selected work"
      className="relative scroll-mt-24 bg-[#F6F5F0] pb-4 pt-14 sm:scroll-mt-28 sm:pt-16"
    >
      <div className="relative z-10 mx-auto mb-10 flex w-full max-w-[1180px] flex-col items-center gap-4 px-5 text-center sm:mb-14">
        <div>
          <span className="font-display text-sm italic text-orange-700">
            01 — Selected
          </span>
          <BlurRevealTitle
            as="h2"
            className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#141414] sm:text-5xl md:text-6xl"
          >
            Our Work
          </BlurRevealTitle>
        </div>
        <Link
          href="/work"
          className="group inline-flex items-center gap-2 text-sm font-medium text-[#5C5A55] transition-colors hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
        >
          All case studies
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <ProjectDeck projects={deckProjects} ground="#F6F5F0" />

      <div className="relative z-10 mx-auto flex max-w-[1180px] justify-center pt-4 pb-12 sm:pt-6">
        <Link
          href="/work"
          className="group relative inline-flex items-center gap-1.5 py-1 text-sm font-medium text-[#5C5A55] transition-colors duration-300 ease-out hover:text-orange-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600 sm:text-base"
        >
          <span className="relative">
            View more
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-orange-600 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */
/*  4.2 APPROACH (id="approach")                                         */
/* ───────────────────────────────────────────────────────────────────── */

const APPROACH_STEPS = [
  {
    step: "01",
    title: "Discovery & Strategy",
    description:
      "We dissect your business model, customer psychology, and competitive landscape to define a clear roadmap with measurable deliverables.",
  },
  {
    step: "02",
    title: "Iterative Design Sprints",
    description:
      "Rapid visual explorations, wireframing, and interactive prototypes with transparent progress updates and continuous stakeholder alignment.",
  },
  {
    step: "03",
    title: "Modern Engineering",
    description:
      "Pixel-perfect implementation built on Next.js, Tailwind CSS, and WebGL with rigorous attention to speed, SEO, and accessible interaction.",
  },
  {
    step: "04",
    title: "Launch & Growth Tuning",
    description:
      "Seamless deployment, analytics tracking, and ongoing sprint support ensuring conversion velocity from day one.",
  },
];

function ApproachSection() {
  return (
    <section
      id="approach"
      aria-label="Studio Approach and Methodology"
      className="relative scroll-mt-24 bg-[#F6F5F0] pt-16 sm:scroll-mt-28 sm:pt-24"
    >
      <div className="mx-auto grid w-full max-w-[1100px] gap-12 px-4 pb-16 sm:px-5 sm:pb-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="font-display text-sm italic text-orange-700">
            Method
          </span>
          <BlurRevealTitle
            as="h2"
            className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-[#141414] sm:text-5xl md:text-6xl"
          >
            Approach
          </BlurRevealTitle>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5C5A55] sm:text-base">
            A disciplined, sprint-based workflow focused on craft, speed, and
            tangible business metrics.
          </p>
          <Link
            href="/meeting"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#141414] transition-colors hover:text-orange-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
          >
            Walk through it in 45 minutes
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-y-2 left-[7px] w-px bg-gradient-to-b from-orange-500/70 via-[#141414]/[0.14] to-transparent"
          />
          {APPROACH_STEPS.map((item) => (
            <li key={item.step} className="relative pb-10 pl-10 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 flex size-3.5 items-center justify-center rounded-full border border-orange-500/60 bg-[#F6F5F0]"
              >
                <span className="size-1.5 rounded-full bg-orange-600" />
              </span>
              <span className="font-display text-sm text-orange-700">
                {item.step}
              </span>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#141414] sm:text-2xl">
                {item.title}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C5A55] sm:text-base">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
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
      className="relative flex min-h-[440px] w-full scroll-mt-24 items-center justify-center overflow-hidden border-b border-[#141414]/12 bg-[#F6F5F0] px-5 py-20 text-[#141414] sm:min-h-[560px] sm:scroll-mt-28 sm:py-28"
    >
      <InteractiveGrid cellSize={44} className="text-[#f97316]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-[#F6F5F0] via-[#F6F5F0]/80 to-transparent sm:h-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-[#F6F5F0] to-transparent"
      />
      <div className="pointer-events-none relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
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
            ariaLabel="Book a 45-minute discovery call with Miux Studio"
            title="Book a 45-min call with Miux Studio"
            className="w-full max-w-[280px] sm:w-auto"
          />
        </div>
      </div>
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
        "pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[850px] h-14 sm:h-20 overflow-hidden select-none transform-gpu will-change-[opacity] transition-opacity duration-500",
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
  const cmsTestimonials: TestimonialItem[] = testimonialRows.map((item, index) => ({
    id: `cms-${index}`,
    quote: item.quote,
    name: item.author,
    handle: "",
    role: item.role,
    company: item.company,
    website: item.websiteUrl ?? "",
    profileUrl: item.websiteUrl ?? "",
  }));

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
        <Stats />
        <CareersValues />
        <Pricing plans={cmsPlans} />
        <section
          aria-label="Social Marketing and Web Design"
          className="relative w-full overflow-hidden bg-[#F6F5F0] py-2 sm:py-6"
        >
          <h2 className="sr-only">Social Marketing &amp; Web Design</h2>
          <TextLoop
            text="Social Marketing ✦ Web Design"
            shape="wave"
            speed={55}
            direction="forward"
            separator="✦"
            curviness={46}
            tilt={2}
            fontSize={46}
            fontWeight={800}
            letterSpacing={2}
            uppercase
            ribbon
            ribbonColor="#f97316"
            ribbonWidth={86}
            edgeFade={0}
            cross
            crossAngle={17}
            draggable={false}
            scrollBoost={0}
            outline={false}
            pauseOnHover
            outlineWidth={1.5}
            color="#f0f0f0"
            crossColor="#f0f0f0"
            className="min-h-[150px] sm:min-h-[240px]"
          />
        </section>
        <Testimonials items={cmsTestimonials} />
        <FAQs items={faqs} />
        <FinalCTA />
      </main>
      <Footer />

      {/* Sticky half-moon shape rounded blur: hidden on Hero section, active while scrolling below */}
      <StickyHalfMoonBlur />
    </div>
  );
}
