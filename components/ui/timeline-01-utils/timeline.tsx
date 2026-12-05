"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export interface TimelineItem {
  title: string;
  description: string;
  date: string;
  image?: string;
}

export interface TimelineProps {
  items: TimelineItem[];
}

const SPINE_FADE_MASK =
  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 7%, #000 17%, #000 83%, rgba(0,0,0,0.35) 93%, transparent 100%)";

export function Timeline({ items }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 65%"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      ref={containerRef}
      className="relative px-4 py-8 sm:px-6 md:px-10 md:py-16 lg:px-16"
    >
      {/* Vertical dotted spine + progressive blurred orange line with fixed top/bottom fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-6 top-4 flex w-5 -translate-x-1/2 justify-center sm:left-8 md:bottom-6 md:left-1/2 md:top-6"
        style={{
          WebkitMaskImage: SPINE_FADE_MASK,
          maskImage: SPINE_FADE_MASK,
        }}
      >
        {/* Subtle vertical dotted rail */}
        <div
          className="h-full w-[3px] opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(20, 20, 20, 0.24) 1.25px, transparent 1.5px)",
            backgroundSize: "3px 12px",
            backgroundRepeat: "repeat-y",
            backgroundPosition: "center top",
          }}
        />

        {/* Crisp linear orange progress spine (no neon glow) */}
        <motion.div
          className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 origin-top bg-gradient-to-b from-orange-500 via-orange-600 to-amber-500 will-change-transform"
          style={reduceMotion ? undefined : { scaleY: lineScaleY }}
        />

        {/* Fixed progressive blur caps softening both ends of the spine */}
        <div
          className="absolute inset-x-0 top-0 h-20"
          style={{
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
            background:
              "linear-gradient(to bottom, #F6F5F0 0%, rgba(246, 245, 240, 0.55) 45%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-20"
          style={{
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
            background:
              "linear-gradient(to top, #F6F5F0 0%, rgba(246, 245, 240, 0.55) 45%, transparent 100%)",
          }}
        />
      </div>

      <div className="space-y-10 sm:space-y-12 md:space-y-16">
        {items.map((item, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div
              key={`${item.date}-${item.title}`}
              className="relative grid grid-cols-1 items-center gap-5 pl-7 sm:pl-10 md:grid-cols-2 md:gap-12 md:pl-0"
            >
              {/* Clean minimal dot marker (no outer ring, no neon glow) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-2.5 z-10 size-2 -translate-x-1/2 rounded-full bg-orange-600 sm:left-2 md:left-1/2 md:top-1/2 md:-translate-y-1/2"
              />

              {/* Text content */}
              <div
                className={
                  isEven
                    ? "md:pr-10 md:text-right"
                    : "md:order-2 md:pl-10 md:text-left"
                }
              >
                <span className="inline-block rounded-full border border-orange-500/25 bg-orange-50 px-3 py-0.5 font-mono text-xs font-medium text-orange-700">
                  {item.date}
                </span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#141414] sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5A55] sm:text-base">
                  {item.description}
                </p>
              </div>

              {/* Image card */}
              {item.image && (
                <div
                  className={isEven ? "md:pl-10" : "md:order-1 md:pr-10"}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#141414]/10 bg-[#ECEAE3] shadow-[0_14px_34px_-18px_rgba(20,20,20,0.2)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Timeline;
