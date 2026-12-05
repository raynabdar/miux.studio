"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";

export interface MetallicPaintProps {
  imageSrc?: string;
  text?: string;
  fontFamily?: string;
  fontWeight?: number | string;
  color?: string;
  density?: number;
  softness?: number;
  dispersion?: number;
  distortion?: number;
  edgeBend?: number;
  angle?: number;
  scale?: number;
  speed?: number;
  rotation?: number;
  mouseTilt?: number;
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Lightweight GSAP liquid-metallic display wordmark (replaces heavy WebGL Poisson fluid solver).
 * Zero WebGL, instant paint, smooth GSAP metallic sheen sweep & subtle 3D mouse tilt.
 */
export default function MetallicPaint({
  text = "MIUX",
  fontFamily = "var(--font-forcen), 'Forcen', sans-serif",
  fontWeight = 700,
  color = "#ff8d3d",
  speed = 0.6,
  mouseTilt = 0.5,
  intro = true,
  className = "",
  style,
}: MetallicPaintProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const word = wordRef.current;
    const sheen = sheenRef.current;
    if (!container || !word) return;

    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const ctx = gsap.context(() => {
      if (intro && !reduced) {
        gsap.fromTo(
          word,
          { opacity: 0, y: 18, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
            force3D: true,
          },
        );
      }

      if (sheen && !reduced) {
        gsap.to(sheen, {
          backgroundPosition: "220% 50%",
          duration: Math.max(2.4, 4.2 / Math.max(speed, 0.25)),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }
    }, container);

    const finePointer =
      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ??
      false;

    if (!finePointer || reduced || mouseTilt <= 0) {
      return () => ctx.revert();
    }

    const qRx = gsap.quickTo(word, "rotateX", {
      duration: 0.4,
      ease: "power3.out",
      force3D: true,
    });
    const qRy = gsap.quickTo(word, "rotateY", {
      duration: 0.4,
      ease: "power3.out",
      force3D: true,
    });

    const onMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      qRy(nx * 12 * mouseTilt);
      qRx(-ny * 10 * mouseTilt);
    };

    const onLeave = () => {
      qRx(0);
      qRy(0);
    };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerleave", onLeave);

    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      ctx.revert();
    };
  }, [intro, speed, mouseTilt]);

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full items-center justify-center select-none ${className}`}
      style={{ perspective: "900px", ...style }}
    >
      <div
        ref={wordRef}
        className="relative flex items-center justify-center will-change-transform"
        style={{ transformStyle: "preserve-3d" }}
      >
        <span
          ref={sheenRef}
          aria-label={text}
          className="block text-center leading-none tracking-[0.06em] uppercase"
          style={{
            fontFamily,
            fontWeight,
            fontSize: "clamp(72px, 16vw, 180px)",
            backgroundImage: `linear-gradient(115deg, #141414 0%, #5c2d16 18%, ${color} 36%, #fff5eb 50%, #ea580c 66%, #3f1d0b 84%, #141414 100%)`,
            backgroundSize: "240% 100%",
            backgroundPosition: "0% 50%",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(0 16px 28px rgba(234, 88, 12, 0.24))",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
