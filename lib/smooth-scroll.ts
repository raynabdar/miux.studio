import type Lenis from "lenis";

let instance: Lenis | null = null;
let activeScrollRaf = 0;

export function registerLenis(lenis: Lenis | null) {
  instance = lenis;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function animateScrollTo(targetY: number, durationMs: number) {
  if (activeScrollRaf) {
    window.cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = 0;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 1) return;

  const startTime = performance.now();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / Math.max(1, durationMs));
    window.scrollTo(0, startY + distance * easeOutCubic(progress));
    if (progress < 1) {
      activeScrollRaf = window.requestAnimationFrame(step);
    } else {
      activeScrollRaf = 0;
    }
  };

  activeScrollRaf = window.requestAnimationFrame(step);
}

/** Smoothly scrolls to a target element or Y offset at a gentle, unhurried pace. */
export function scrollToTarget(
  target: number | HTMLElement,
  durationSec = 1.65,
) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targetY =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top + window.scrollY;

  if (reduced) {
    window.scrollTo(0, targetY);
    return;
  }

  if (instance) {
    instance.scrollTo(target, {
      duration: durationSec,
      easing: easeOutCubic,
    });
    return;
  }

  animateScrollTo(targetY, durationSec * 1000);
}

/** Scrolls to the top through Lenis when it is running, otherwise smoothly via rAF. */
export function scrollToTop() {
  scrollToTarget(0, 1.65);
}

/** Pauses wheel/touch scrolling (e.g. while a modal or the mobile menu is open). */
export function setSmoothScrollEnabled(enabled: boolean) {
  if (typeof document === "undefined") return;
  if (enabled) {
    instance?.start();
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    return;
  }
  instance?.stop();
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
}
