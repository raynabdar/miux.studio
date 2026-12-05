"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const PRELOAD_SESSION_KEY = "miux_smoke_preloaded";

/**
 * Lightweight GSAP smoke-white preloader for mobile, tablet, and desktop.
 * Zero WebGL, zero canvas — pure GPU-composited mist layers that smoothly
 * mask initial font/paint hydration and dismiss automatically in under 1s.
 */
export function SitePreloader() {
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const smokeARef = useRef<HTMLDivElement | null>(null);
  const smokeBRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clearPending = () => {
      document.documentElement.classList.remove("miux-preload-pending");
    };

    try {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduced || sessionStorage.getItem(PRELOAD_SESSION_KEY) === "true") {
        clearPending();
        return;
      }
      sessionStorage.setItem(PRELOAD_SESSION_KEY, "true");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads sessionStorage unavailable during SSR
      setVisible(true);
      clearPending();
    } catch {
      clearPending();
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => setVisible(false),
      });

      if (smokeARef.current) {
        gsap.fromTo(
          smokeARef.current,
          { xPercent: -4, yPercent: 3, scale: 1, opacity: 0.75 },
          {
            xPercent: 4,
            yPercent: -6,
            scale: 1.12,
            opacity: 0.95,
            duration: 0.95,
            ease: "sine.inOut",
            force3D: true,
          },
        );
      }

      if (smokeBRef.current) {
        gsap.fromTo(
          smokeBRef.current,
          { xPercent: 5, yPercent: 4, scale: 1.04, opacity: 0.6 },
          {
            xPercent: -3,
            yPercent: -5,
            scale: 1.14,
            opacity: 0.85,
            duration: 0.95,
            ease: "sine.inOut",
            force3D: true,
          },
        );
      }

      if (brandRef.current) {
        tl.fromTo(
          brandRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.34, force3D: true },
          0,
        );
      }

      if (barRef.current) {
        tl.fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.52, ease: "power2.inOut", force3D: true },
          0.08,
        );
      }

      tl.to(
        brandRef.current,
        { y: -12, opacity: 0, duration: 0.28, ease: "power2.in", force3D: true },
        0.58,
      ).to(
        root,
        {
          opacity: 0,
          yPercent: -3,
          duration: 0.42,
          ease: "power2.inOut",
          force3D: true,
        },
        0.64,
      );
    }, root);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      id="loader"
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[10000] flex h-dvh w-full items-center justify-center overflow-hidden bg-[#FAF9F5] select-none will-change-[transform,opacity]"
    >
      <span className="sr-only">Loading MIUX STUDIO</span>

      {/* Soft smoke-white atmospheric mist layers (pure CSS gradients + GSAP transform) */}
      <div
        ref={smokeARef}
        aria-hidden="true"
        className="absolute -inset-[12%] will-change-transform"
        style={{
          background:
            "radial-gradient(58% 48% at 32% 38%, rgba(255, 255, 255, 0.96) 0%, rgba(246, 244, 238, 0.72) 48%, transparent 78%)",
        }}
      />
      <div
        ref={smokeBRef}
        aria-hidden="true"
        className="absolute -inset-[12%] will-change-transform"
        style={{
          background:
            "radial-gradient(52% 46% at 68% 64%, rgba(255, 245, 235, 0.85) 0%, rgba(254, 215, 170, 0.22) 42%, transparent 74%)",
        }}
      />

      <div
        ref={brandRef}
        className="relative z-10 flex flex-col items-center gap-3.5 text-center will-change-[transform,opacity]"
      >
        <span className="font-brand text-lg font-bold tracking-[0.14em] text-[#141414] uppercase sm:text-xl">
          MIUX STUDIO
        </span>
        <div className="h-[2px] w-28 overflow-hidden rounded-full bg-[#141414]/10">
          <div
            ref={barRef}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}

export default SitePreloader;
