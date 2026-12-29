"use client";

import { BlurRevealTitle } from "@/components/ui/blur-reveal-title";
import {
  testimonials as TESTIMONIALS_DATA,
  type TestimonialItem,
} from "@/lib/testimonials";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function TestimonialCard({
  item,
  tone,
  fluid = false,
}: {
  item: TestimonialItem;
  tone: number;
  fluid?: boolean;
}) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col justify-between rounded-2xl border border-[#141414]/[0.10] bg-white/88 p-5 shadow-[0_12px_36px_-18px_rgba(20,20,20,0.09)] transition-[border-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-orange-500/70 hover:shadow-[0_18px_40px_-20px_rgba(249,115,22,0.35)] sm:p-6",
        fluid
          ? "w-full"
          : "w-[min(86vw,340px)] shrink-0 sm:w-[360px]",
      )}
    >
      <blockquote>
        <p className="text-sm font-normal leading-relaxed text-[#2E2D2A] sm:text-[15px]">
          &ldquo;{item.quote}&rdquo;
        </p>
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-[#141414]/[0.08] pt-4">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold text-white",
            tone % 2 === 0
              ? "bg-gradient-to-br from-orange-500 to-amber-600"
              : "bg-gradient-to-br from-[#2E2D2A] to-[#141414]",
          )}
        >
          {initials(item.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#141414] sm:text-base">
            {item.name}
          </p>
          <p className="truncate text-xs text-[#78756E]">
            {item.role}
            {item.company ? ` · ${item.company}` : ""}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

function MarqueeRow({
  items,
  reverse = false,
  duration,
}: {
  items: TestimonialItem[];
  reverse?: boolean;
  duration: string;
}) {
  const half = [...items, ...items];

  return (
    <div className="overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className={cn(
          "flex w-max gap-4 pr-4 group-hover/testimonials:[animation-play-state:paused] group-focus-within/testimonials:[animation-play-state:paused]",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
        style={{ "--duration": duration } as CSSProperties}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
            className="flex gap-4 pr-4"
          >
            {half.map((item, index) => (
              <TestimonialCard
                key={`${copy}-${item.id}-${index}`}
                item={item}
                tone={index}
              />
            ))}
          </div>
        ))}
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
  const visibleItems = items.length > 0 ? items : TESTIMONIALS_DATA;
  const secondRow = [
    ...visibleItems.slice(Math.ceil(visibleItems.length / 2)),
    ...visibleItems.slice(0, Math.ceil(visibleItems.length / 2)),
  ];

  return (
    <section
      id="testimonials"
      aria-label="Client testimonials"
      data-testimonials-marquee=""
      className={cn(
        "group/testimonials relative overflow-hidden bg-[#F6F5F0] py-16 text-[#141414] sm:py-24",
        className,
      )}
    >
      <div className="mx-auto max-w-4xl px-5 text-center">
        <BlurRevealTitle
          as="h2"
          className="text-2xl font-bold leading-tight tracking-[-0.05em] text-[#141414] sm:text-4xl lg:text-5xl"
        >
          <span className="inline-block bg-gradient-to-r from-[#141414] via-[#4A2511] to-orange-600 bg-clip-text font-bold text-transparent">
            Notes from teams we have worked with.
          </span>
        </BlurRevealTitle>
        <p className="mx-auto mt-2.5 max-w-xl text-xs font-medium leading-relaxed text-[#5C5A55] sm:text-base">
          Short comments on brand, web, and automation work with{" "}
          <span className="font-brand text-[0.86em] font-bold tracking-[0.05em] text-[#141414] uppercase">
            MIUX STUDIO
          </span>
          .
        </p>
      </div>

      <div
        className="mt-10 space-y-4 motion-reduce:hidden sm:mt-12"
        aria-hidden="true"
      >
        <MarqueeRow items={visibleItems} duration="46s" />
        <MarqueeRow items={secondRow} reverse duration="52s" />
      </div>

      <div className="mx-auto mt-10 hidden max-w-[1150px] grid-cols-1 gap-4 px-5 motion-reduce:grid sm:mt-12 sm:grid-cols-2">
        {visibleItems.map((item, index) => (
          <TestimonialCard key={item.id} item={item} tone={index} fluid />
        ))}
      </div>

      <ul className="sr-only motion-reduce:hidden">
        {visibleItems.map((item) => (
          <li key={item.id}>
            {item.name}, {item.role}
            {item.company ? ` of ${item.company}` : ""}: {item.quote}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ClientFeedback;
export { ClientFeedback, ClientFeedback as Testimonials };
