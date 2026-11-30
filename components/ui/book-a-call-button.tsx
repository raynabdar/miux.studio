"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface BookACallButtonProps {
  label?: string;
  hoverLabel?: string;
  badgeText?: string;
  avatarSrc?: string;
  href?: string;
  stageDelayMs?: number;
  onBookCall?: () => void;
  className?: string;
  ariaLabel?: string;
  title?: string;
}

type Stage = "idle" | "paired" | "engaged";

const SPRING: Transition = { type: "spring", stiffness: 190, damping: 26, mass: 1.05 };
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const INSTANT: Transition = { duration: 0.01 };

/**
 * Orange booking CTA with the avatar / YOU hover morph, in the site's CTA
 * styling. Idle it is a plain pill; hovering rolls the founder and a YOU chip
 * in, then folds them together and reveals the short call to action.
 */
export function BookACallButton({
  label = "Book a 45-min call",
  hoverLabel = "Let's talk!",
  badgeText = "YOU",
  avatarSrc = "/founder.jpg",
  href = "/meeting",
  stageDelayMs = 620,
  onBookCall,
  className,
  ariaLabel,
  title,
}: BookACallButtonProps) {
  const [stage, setStage] = useState<Stage>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();

  const clearTimers = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (leaveTimer.current !== null) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const enter = useCallback(() => {
    clearTimers();
    timer.current = setTimeout(() => {
      setStage("paired");
      timer.current = setTimeout(() => setStage("engaged"), stageDelayMs);
    }, 65);
  }, [clearTimers, stageDelayMs]);

  const leave = useCallback(() => {
    clearTimers();
    leaveTimer.current = setTimeout(() => setStage("idle"), 140);
  }, [clearTimers]);

  const idle = stage === "idle";
  const paired = stage === "paired";
  const engaged = stage === "engaged";
  const morph = reduce ? INSTANT : SPRING;

  return (
    <MotionConfig reducedMotion="user">
      <Link
        href={href}
        onClick={onBookCall}
        title={title ?? label}
        aria-label={ariaLabel ?? `${label} — ${hoverLabel}`}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") enter();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") leave();
        }}
        onFocus={enter}
        onBlur={leave}
        className={cn(
          "group relative inline-flex h-14 min-w-[224px] items-center justify-center overflow-hidden rounded-full bg-[#F97316] px-6 text-[15px] font-semibold tracking-[-0.01em] text-[#141414] select-none",
          "ring-1 ring-inset ring-white/35",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-2px_6px_rgba(154,52,0,0.22),0_18px_44px_-18px_rgba(249,115,22,0.65)]",
          "transition-[background-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:-translate-y-0.5 hover:bg-[#FB7A22] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-2px_6px_rgba(154,52,0,0.22),0_24px_54px_-18px_rgba(249,115,22,0.8)]",
          "active:scale-[0.985]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600",
          className,
        )}
      >
        <AnimatePresence mode="sync" initial={false}>
          {idle ? (
            <motion.span
              key="idle"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14, filter: "blur(4px)" }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                transition: reduce ? INSTANT : { duration: 0.36, delay: 0.1, ease: EASE_OUT },
              }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: -18,
                      filter: "blur(4px)",
                      transition: { duration: 0.24, ease: EASE_OUT },
                    }
              }
              className="absolute inset-0 flex items-center justify-center gap-2 px-6 whitespace-nowrap"
            >
              <span>{label}</span>
              <ArrowUpRightIcon
                aria-hidden="true"
                size={18}
                className="inline-flex shrink-0 items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </motion.span>
          ) : (
            <motion.span
              key="active"
              initial={reduce ? { opacity: 1 } : { opacity: 0 }}
              animate={{
                opacity: 1,
                transition: reduce ? INSTANT : { duration: 0.28, delay: 0.06, ease: EASE_OUT },
              }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.96,
                      filter: "blur(3px)",
                      transition: { duration: 0.24, ease: EASE_OUT },
                    }
              }
              className="relative flex items-center"
            >
              <motion.span
                initial={
                  reduce
                    ? { opacity: 1 }
                    : { x: -16, scale: 0.65, rotate: -18, opacity: 0, filter: "blur(5px)" }
                }
                animate={{ x: 0, scale: 1, rotate: 0, opacity: 1, filter: "blur(0px)" }}
                transition={reduce ? INSTANT : { ...morph, delay: 0.05 }}
                className="relative z-10 size-10 shrink-0 overflow-hidden rounded-full bg-[#F6F5F0] shadow-[0_2px_10px_rgba(20,20,20,0.28)]"
              >
                <Image
                  src={avatarSrc}
                  alt=""
                  width={40}
                  height={40}
                  className="size-full object-cover"
                />
              </motion.span>

              <motion.span
                aria-hidden="true"
                initial={
                  reduce
                    ? { opacity: 1 }
                    : { width: 12, marginLeft: 8, marginRight: 8, opacity: 0, scale: 0.4, rotate: -90 }
                }
                animate={{
                  width: paired ? 12 : 0,
                  marginLeft: paired ? 8 : 0,
                  marginRight: paired ? 8 : 0,
                  opacity: paired ? 1 : 0,
                  scale: paired ? 1 : 0.3,
                  rotate: paired ? 0 : 90,
                }}
                transition={reduce ? INSTANT : { ...morph, delay: paired ? 0.1 : 0 }}
                className="inline-flex h-3.5 shrink-0 items-center justify-center overflow-hidden"
              >
                <span className="text-[15px] font-bold leading-none">+</span>
              </motion.span>

              <motion.span
                initial={
                  reduce
                    ? { opacity: 1 }
                    : { x: 16, scale: 0.65, rotate: 16, opacity: 0, filter: "blur(5px)" }
                }
                animate={{
                  x: 0,
                  scale: 1,
                  rotate: 0,
                  opacity: 1,
                  filter: "blur(0px)",
                  marginLeft: engaged ? -18 : 0,
                }}
                transition={reduce ? INSTANT : { ...morph, delay: paired ? 0.14 : 0 }}
                className="relative z-20 grid size-10 shrink-0 place-items-center rounded-full bg-white text-[10px] font-bold uppercase tracking-[0.02em] text-[#141414] shadow-[0_2px_10px_rgba(20,20,20,0.28)]"
              >
                {badgeText}
              </motion.span>

              <motion.span
                initial={false}
                animate={{ width: engaged ? 84 : 0 }}
                transition={morph}
                className="flex shrink-0 items-center overflow-hidden"
              >
                <motion.span
                  animate={{
                    opacity: engaged ? 1 : 0,
                    x: engaged ? 0 : -8,
                    filter: engaged || reduce ? "blur(0px)" : "blur(6px)",
                  }}
                  transition={
                    reduce
                      ? INSTANT
                      : { duration: 0.42, delay: engaged ? 0.24 : 0, ease: EASE_OUT }
                  }
                  className="inline-block whitespace-nowrap pl-2"
                >
                  {hoverLabel}
                </motion.span>
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    </MotionConfig>
  );
}

export default BookACallButton;
