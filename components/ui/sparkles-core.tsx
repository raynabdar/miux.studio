"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface SparklesCoreProps {
  id?: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  particleDensity?: number;
  className?: string;
  particleColor?: string;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export function SparklesCore({
  background = "transparent",
  minSize = 0.4,
  maxSize = 1,
  particleDensity = 1200,
  className,
  particleColor = "#FFFFFF",
}: SparklesCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let raf = 0;
    let visible = true;
    let alive = true;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    const initParticles = () => {
      const area = Math.max(width * height, 1);
      const count = Math.min(48, Math.max(8, Math.round((area / 10000) * (particleDensity / 50))));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: minSize + Math.random() * Math.max(0.1, maxSize - minSize),
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: 0.2 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const draw = (time: number) => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = particleColor;
      for (const p of particles) {
        if (!reduceMotion) {
          p.x = (p.x + p.vx + width) % width;
          p.y = (p.y + p.vy + height) % height;
        }
        const twinkle = reduceMotion
          ? p.alpha
          : p.alpha * (0.45 + 0.55 * Math.sin(time * 0.003 + p.phase));
        ctx.globalAlpha = Math.max(0.05, Math.min(1, twinkle));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (!raf && alive && visible && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    resize();
    wake();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", wake);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [minSize, maxSize, particleDensity, particleColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none block h-full w-full", className)}
      style={{ background }}
    />
  );
}
