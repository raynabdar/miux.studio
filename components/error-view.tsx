"use client";

import Link from "next/link";
import { Footer, Navbar } from "@/components/site-shell";
import { ArrowLeftIcon } from "@/components/ui/arrow-left";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import { BookTextIcon } from "@/components/ui/book-text";
import { CalendarDaysIcon } from "@/components/ui/calendar-days";
import { MessageCircleIcon } from "@/components/ui/message-circle";
import { SparklesIcon } from "@/components/ui/sparkles";
import MetallicPaint from "@/components/ui/metallic-paint";

export interface ErrorViewProps {
  badge?: string;
  error?: (Error & { digest?: string }) | null;
  reset?: () => void;
  resetLabel?: string;
  showChrome?: boolean;
}

export function ErrorView({
  badge = "500 / Application Error",
  error,
  reset,
  resetLabel = "Try again",
  showChrome = true,
}: ErrorViewProps) {
  const errorName = error?.name && error.name !== "Error" ? error.name : null;
  const badgeText = errorName ? `${badge} · ${errorName}` : badge;

  const body = (
    <main className="relative flex flex-1 min-h-[80svh] flex-col items-center justify-center overflow-hidden bg-[#F6F5F0] px-4 pb-16 pt-28 text-center text-[#141414] sm:px-6 sm:pb-24 sm:pt-32">
      {/* Subtle ambient orange glow matching site theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(249,115,22,0.10)_0%,rgba(234,88,12,0.03)_45%,transparent_70%)] blur-[90px] transform-gpu"
      />

      <div className="relative z-10 h-[170px] w-full max-w-2xl sm:h-[230px] md:h-[280px]">
        <MetallicPaint
          text="MIUX"
          color="#ff8d3d"
          density={4.5}
          softness={0.45}
          dispersion={0.29}
          distortion={0.67}
          edgeBend={0.25}
          angle={127}
          scale={0.75}
          speed={0.6}
          rotation={0}
          mouseTilt={0.5}
          intro
          fontFamily="Forcen, sans-serif"
          fontWeight={400}
          lightMode
        />
      </div>

      <div className="relative z-10 mt-2 flex w-full max-w-2xl flex-col items-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-white/75 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-orange-700 backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-orange-500" aria-hidden="true" />
          {badgeText}
        </span>

        <h1 className="mt-4 text-balance text-3xl font-semibold tracking-[-0.04em] text-[#141414] sm:text-5xl">
          Something went{" "}
          <span className="font-display font-normal italic text-orange-600">
            wrong
          </span>
        </h1>

        <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-[#5C5A55] sm:text-base">
          An unexpected issue occurred while rendering this page. You can try
          refreshing the view or return to the homepage.
        </p>

        {error?.message && (
          <p className="mt-3 max-w-lg rounded-xl border border-[#141414]/10 bg-white/75 px-3.5 py-2 font-mono text-xs text-[#5C5A55] backdrop-blur-md">
            {error.name ? `${error.name}: ` : ""}
            {error.message}
          </p>
        )}

        {/* Primary actions */}
        <div className="mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
          {reset && (
            <button
              type="button"
              onClick={() => reset()}
              className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3 text-sm font-semibold text-[#F6F5F0] shadow-[0_12px_28px_-14px_rgba(20,20,20,0.45)] transition-[background-color,transform] duration-200 hover:bg-[#262626] active:scale-[0.98] sm:w-auto"
            >
              <span>{resetLabel}</span>
            </button>
          )}

          <Link
            href="/"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#141414]/15 bg-white/80 px-6 py-3 text-sm font-semibold text-[#141414] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 hover:border-orange-500/45 hover:bg-white active:scale-[0.98] sm:w-auto"
          >
            <ArrowLeftIcon
              size={16}
              className="inline-flex items-center justify-center transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Back to Home Page</span>
          </Link>

          <Link
            href="/meeting"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-orange-500/35 bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(234,88,12,0.45)] transition-[filter,transform] duration-200 hover:brightness-105 active:scale-[0.98] sm:w-auto"
          >
            <CalendarDaysIcon
              size={16}
              className="inline-flex items-center justify-center"
              aria-hidden="true"
            />
            <span>Book a Call</span>
            <ArrowUpRightIcon
              size={16}
              className="inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Secondary navigation cards */}
        <div className="mt-6 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3">
          <Link
            href="/work"
            className="group flex items-center justify-center gap-2 rounded-2xl border border-[#141414]/10 bg-white/75 px-4 py-3 text-xs font-medium text-[#141414] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 hover:border-orange-500/45 hover:bg-white active:scale-[0.98] sm:text-sm"
          >
            <SparklesIcon size={14} className="inline-flex items-center justify-center text-orange-600" aria-hidden="true" />
            <span>View Work</span>
          </Link>

          <Link
            href="/teardown"
            className="group flex items-center justify-center gap-2 rounded-2xl border border-[#141414]/10 bg-white/75 px-4 py-3 text-xs font-medium text-[#141414] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 hover:border-orange-500/45 hover:bg-white active:scale-[0.98] sm:text-sm"
          >
            <BookTextIcon
              size={14}
              className="inline-flex items-center justify-center text-orange-600"
              aria-hidden="true"
            />
            <span>Free Teardown</span>
          </Link>

          <Link
            href="/contact"
            className="group flex items-center justify-center gap-2 rounded-2xl border border-[#141414]/10 bg-white/75 px-4 py-3 text-xs font-medium text-[#141414] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 hover:border-orange-500/45 hover:bg-white active:scale-[0.98] sm:text-sm"
          >
            <MessageCircleIcon size={14} className="inline-flex items-center justify-center text-orange-600" aria-hidden="true" />
            <span>Get Support</span>
          </Link>
        </div>
      </div>
    </main>
  );

  if (!showChrome) {
    return body;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F0] text-[#141414]">
      <Navbar />
      {body}
      <Footer />
    </div>
  );
}
