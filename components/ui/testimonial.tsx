"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import { EarthIcon } from "@/components/ui/earth";
import { BlurRevealTitle } from "@/components/ui/blur-reveal-title";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";
import Image from "next/image";
import {
  testimonials as TESTIMONIALS_DATA,
  type TestimonialItem,
} from "@/lib/testimonials";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function Testimonial3DCard({ item }: { item: TestimonialItem }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moveRafRef = useRef(0);

  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [isTiltActive, setIsTiltActive] = useState(false);
  const canTiltRef = useRef(true);

  useEffect(() => {
    canTiltRef.current =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!canTiltRef.current || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (moveRafRef.current) return;
    moveRafRef.current = requestAnimationFrame(() => {
      moveRafRef.current = 0;
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;

      const xPct = (mouseX / rect.width) * 100;
      const yPct = (mouseY / rect.height) * 100;

      // Gentle, slower organic 3D tilt
      const rX = (mouseY / rect.height - 0.5) * -10;
      const rY = (mouseX / rect.width - 0.5) * 10;

      setRotateX(rX);
      setRotateY(rY);
      setGlarePos({ x: xPct, y: yPct });
    });
  };

  const handleMouseEnter = () => {
    if (!canTiltRef.current) return;
    setIsHovered(true);
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsTiltActive(true);
    }, 200);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      setIsTiltActive(false);
      setRotateX(0);
      setRotateY(0);
    }, 120);
  };

  return (
    <div style={{ perspective: "1000px" }} className="h-full w-full select-none">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          background: "var(--deal-bg, rgba(255, 255, 255, 0.88))",
          color: "var(--deal-ink, #141414)",
          transform: isTiltActive
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015) translateZ(8px)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1) translateZ(0px)",
          transition: isTiltActive
            ? "transform 0.95s cubic-bezier(0.22, 1, 0.36, 1), border-color 1s cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 1.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 1s cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
        className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#141414]/[0.10] p-5 shadow-[0_12px_36px_-18px_rgba(20,20,20,0.09)] hover:border-orange-500/70 sm:p-6"
      >
        {/* Subtle background grid mesh on rest state */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#14141409_1px,transparent_1px),linear-gradient(to_bottom,#14141409_1px,transparent_1px)] bg-[size:48px_52px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] transition-opacity duration-1000 group-hover:opacity-0" />

        {/* Slow, smooth Orange Hover Fill Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 opacity-0 transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
        />

        {/* 3D Specular Shine & Glare Overlay following mouse on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-1000"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(circle 320px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.26) 0%, rgba(255, 140, 40, 0.12) 40%, transparent 75%)`,
            mixBlendMode: "overlay",
          }}
        />

        {/* Extra holographic light sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-1000"
          style={{
            opacity: isHovered ? 0.65 : 0,
            background: `radial-gradient(circle 240px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.2), transparent 70%)`,
          }}
        />

        {/* Card Body Content */}
        <div
          style={{ transform: "translateZ(18px)" }}
          className="relative z-10 flex h-full flex-col justify-between space-y-4"
        >
          {/* Quote */}
          <p
            className="line-clamp-5 text-sm font-normal leading-relaxed transition-colors duration-1000 group-hover:!text-white sm:text-[15px] lg:text-base"
            style={{ color: "var(--deal-ink, #2E2D2A)" }}
          >
            &ldquo;{item.quote}&rdquo;
          </p>

          {/* Author details */}
          <div className="flex items-center justify-between gap-2 border-t border-[#141414]/[0.08] pt-4 transition-colors duration-1000 group-hover:border-white/25">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <h3
                  className="truncate text-sm font-semibold transition-colors duration-1000 group-hover:!text-white sm:text-base"
                  style={{ color: "var(--deal-ink, #141414)" }}
                >
                  {item.name}
                </h3>
                {item.handle && item.profileUrl && (
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${item.name}'s profile (${item.handle})`}
                    title={`Visit ${item.handle}`}
                    className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-orange-600 transition-colors duration-1000 hover:underline group-hover:text-white/95"
                  >
                    <span>{item.handle}</span>
                    <ArrowUpRightIcon
                      size={12}
                      className="inline-flex items-center justify-center opacity-70"
                    />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className="truncate text-xs transition-colors duration-700 group-hover:!text-white/80"
                  style={{ color: "var(--deal-mute, #78756E)" }}
                >
                  {item.role} of
                </span>
                {item.website ? (
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${item.company} website`}
                    title={`Open ${item.company} website`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium underline decoration-dotted underline-offset-2 transition-colors duration-700 group-hover:!text-white"
                    style={{ color: "var(--deal-ink, #2E2D2A)" }}
                  >
                    <span>{item.company}</span>
                    <EarthIcon
                      size={10}
                      className="inline-flex items-center justify-center opacity-60"
                    />
                  </a>
                ) : (
                  <span
                    className="truncate text-xs font-medium transition-colors duration-700 group-hover:!text-white"
                    style={{ color: "var(--deal-ink, #2E2D2A)" }}
                  >
                    {item.company}
                  </span>
                )}
              </div>
            </div>

            {item.avatar ? (
              <Image
                src={item.avatar.src}
                alt={item.avatar.alt}
                width={36}
                height={36}
                loading="lazy"
                className="size-9 shrink-0 rounded-full border border-orange-500/30 object-cover transition-colors duration-700 group-hover:border-white/50"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#141414]/[0.14] bg-[#ECEAE3] text-xs font-semibold text-[#141414] transition-colors duration-700 group-hover:border-white/50 group-hover:bg-white/15 group-hover:text-white"
              >
                {initials(item.name)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClientFeedback({
  className,
  items = TESTIMONIALS_DATA,
}: {
  className?: string;
  items?: TestimonialItem[];
}) {
  const dealCards = useMemo<DealCard[]>(
    () =>
      items.map((item) => ({
        label: `${item.name}, ${item.role} of ${item.company}: ${item.quote}`,
        content: <Testimonial3DCard item={item} />,
      })),
    [items],
  );

  return (
    <CardDeal
      id="testimonials"
      ariaLabel="Client testimonials"
      cards={dealCards}
      columns={3}
      aspect={0.78}
      radius={16}
      length={2.0}
      tint="#f97316"
      tintInk="#ffffff"
      shade="#3b1704"
      curl={90}
      headroom={0.24}
      footroom={0.06}
      className={cn("w-full bg-[#F6F5F0] text-[#141414]", className)}
    >
      {/* Pinned section heading resting cleanly above the dealt cards (no animated background) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-4xl px-5 pt-12 text-center sm:pt-14">
        <BlurRevealTitle
          as="h2"
          className="text-2xl font-bold leading-tight tracking-[-0.05em] text-[#141414] sm:text-4xl lg:text-5xl"
        >
          <span className="inline-block bg-gradient-to-r from-[#141414] via-[#4A2511] to-orange-600 bg-clip-text font-bold text-transparent">
            Trusted by founders and product teams across APAC and the UAE.
          </span>
        </BlurRevealTitle>
        <p className="mx-auto mt-2.5 max-w-xl text-xs font-medium leading-relaxed text-[#5C5A55] sm:text-base">
          How visionary leaders across Asia and the UAE accelerate their growth
          with{" "}
          <span className="font-brand text-[0.86em] font-bold tracking-[0.05em] text-[#141414] uppercase">
            MIUX STUDIO
          </span>
          .
        </p>
      </div>
    </CardDeal>
  );
}

export default ClientFeedback;
export { ClientFeedback, ClientFeedback as Testimonials };
