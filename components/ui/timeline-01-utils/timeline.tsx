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

export function Timeline({ items }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 65%"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={containerRef} className="relative px-4 py-8 sm:px-6 md:px-10 md:py-16 lg:px-16">
      {/* Vertical timeline spine */}
      <div
        aria-hidden="true"
        className="absolute bottom-8 left-6 top-8 w-px bg-[#141414]/10 sm:left-8 md:bottom-10 md:left-1/2 md:top-10 md:-translate-x-1/2"
      >
        <motion.div
          className="h-full w-full origin-top bg-gradient-to-b from-orange-500 via-orange-600 to-amber-500 will-change-transform"
          style={reduceMotion ? undefined : { scaleY: lineScaleY }}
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
              {/* Node dot */}
              <span
                aria-hidden="true"
                className="absolute left-2 top-2 z-10 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-orange-500/70 bg-[#F6F5F0] sm:left-2 md:left-1/2 md:top-1/2 md:-translate-y-1/2"
              >
                <span className="size-1.5 rounded-full bg-orange-600" />
              </span>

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
                  className={
                    isEven ? "md:pl-10" : "md:order-1 md:pr-10"
                  }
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
