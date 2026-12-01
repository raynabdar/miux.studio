"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { SparklesCore } from "@/components/ui/sparkles-core";
import { GripVerticalIcon } from "@/components/ui/grip-vertical";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface CompareProps {
  firstImage?: string;
  secondImage?: string;
  className?: string;
  firstImageClassName?: string;
  secondImageClassname?: string;
  initialSliderPercentage?: number;
  slideMode?: "hover" | "drag";
  showHandlebar?: boolean;
  autoplay?: boolean;
  autoplayDuration?: number;
  interactive?: boolean;
}

export const Compare = ({
  firstImage = "",
  secondImage = "",
  className,
  firstImageClassName,
  secondImageClassname,
  initialSliderPercentage = 50,
  slideMode = "hover",
  showHandlebar = true,
  autoplay = false,
  autoplayDuration = 5000,
  interactive = true,
}: CompareProps) => {
  const sliderPercent = useMotionValue(initialSliderPercentage);
  const [isDragging, setIsDragging] = useState(false);

  const sliderRef = useRef<HTMLDivElement>(null);
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnAnimRef = useRef<AnimationPlaybackControls | null>(null);

  const leftPercent = useMotionTemplate`${sliderPercent}%`;
  const rightInset = useTransform(sliderPercent, (v) => 100 - v);
  const clipPath = useMotionTemplate`inset(0 ${rightInset}% 0 0)`;

  const stopReturnAnim = useCallback(() => {
    if (returnAnimRef.current) {
      returnAnimRef.current.stop();
      returnAnimRef.current = null;
    }
  }, []);

  const stopAutoplay = useCallback(() => {
    if (autoplayRef.current) {
      clearTimeout(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const startAutoplay = useCallback(() => {
    if (!autoplay) return;
    stopAutoplay();

    const startTime = Date.now();
    const tick = () => {
      const elapsedTime = Date.now() - startTime;
      const progress =
        (elapsedTime % (autoplayDuration * 2)) / autoplayDuration;
      const percentage = progress <= 1 ? progress * 100 : (2 - progress) * 100;

      sliderPercent.set(percentage);
      autoplayRef.current = setTimeout(tick, 16);
    };

    tick();
  }, [autoplay, autoplayDuration, stopAutoplay, sliderPercent]);

  useEffect(() => {
    startAutoplay();
    return () => {
      stopAutoplay();
      stopReturnAnim();
    };
  }, [startAutoplay, stopAutoplay, stopReturnAnim]);

  function mouseEnterHandler() {
    if (!interactive) return;
    stopAutoplay();
    stopReturnAnim();
  }

  function mouseLeaveHandler() {
    if (!interactive) return;
    if (slideMode === "drag") {
      setIsDragging(false);
    }
    if (slideMode === "hover") {
      stopReturnAnim();
      returnAnimRef.current = animate(sliderPercent, initialSliderPercentage, {
        duration: 0.75,
        ease: [0.22, 1, 0.36, 1],
      });
    }
    startAutoplay();
  }

  const handleStart = useCallback(() => {
    if (!interactive) return;
    stopReturnAnim();
    if (slideMode === "drag") {
      setIsDragging(true);
    }
  }, [interactive, slideMode, stopReturnAnim]);

  const handleEnd = useCallback(() => {
    if (!interactive) return;
    if (slideMode === "drag") {
      setIsDragging(false);
    }
  }, [interactive, slideMode]);

  const handleMove = useCallback(
    (clientX: number) => {
      if (!interactive || !sliderRef.current) return;
      if (slideMode === "hover" || (slideMode === "drag" && isDragging)) {
        stopReturnAnim();
        const rect = sliderRef.current.getBoundingClientRect();
        const x = clientX - rect.left;
        const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
        sliderPercent.set(percent);
      }
    },
    [interactive, slideMode, isDragging, sliderPercent, stopReturnAnim]
  );

  const handleMouseDown = useCallback(() => handleStart(), [handleStart]);
  const handleMouseUp = useCallback(() => handleEnd(), [handleEnd]);
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => handleMove(e.clientX),
    [handleMove]
  );

  const handleTouchStart = useCallback(() => {
    if (!autoplay) {
      handleStart();
    }
  }, [handleStart, autoplay]);

  const handleTouchEnd = useCallback(() => {
    if (!autoplay) {
      handleEnd();
    }
  }, [handleEnd, autoplay]);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!autoplay) {
        handleMove(e.touches[0].clientX);
      }
    },
    [handleMove, autoplay]
  );

  return (
    <div
      ref={sliderRef}
      className={cn("h-[400px] w-[400px] overflow-hidden", className)}
      style={{
        position: "relative",
        cursor: !interactive ? "default" : slideMode === "drag" ? "grab" : "col-resize",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={mouseLeaveHandler}
      onMouseEnter={mouseEnterHandler}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchMove}
    >
      <AnimatePresence initial={false}>
        <motion.div
          className="absolute top-0 z-30 m-auto h-full w-px bg-gradient-to-b from-transparent from-[5%] via-orange-500 to-transparent to-[95%]"
          style={{
            left: leftPercent,
            top: "0",
            zIndex: 40,
          }}
        >
          <div className="absolute top-1/2 left-0 z-20 h-full w-36 -translate-y-1/2 bg-gradient-to-r from-orange-400 via-transparent to-transparent opacity-50 [mask-image:radial-gradient(100px_at_left,white,transparent)]" />
          <div className="absolute top-1/2 left-0 z-10 h-1/2 w-10 -translate-y-1/2 bg-gradient-to-r from-amber-300 via-transparent to-transparent opacity-100 [mask-image:radial-gradient(50px_at_left,white,transparent)]" />
          <div className="absolute top-1/2 -right-10 h-3/4 w-10 -translate-y-1/2 [mask-image:radial-gradient(100px_at_left,white,transparent)]">
            <MemoizedSparklesCore
              background="transparent"
              minSize={0.4}
              maxSize={1}
              particleDensity={1200}
              className="h-full w-full"
              particleColor="#FFFFFF"
            />
          </div>
          {showHandlebar && (
            <div className="absolute top-1/2 -right-2.5 z-30 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md bg-white shadow-[0px_-1px_0px_0px_#FFFFFF40]">
              <GripVerticalIcon
                size={14}
                aria-hidden="true"
                className="inline-flex items-center justify-center text-black"
              />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="pointer-events-none relative z-20 h-full w-full overflow-hidden">
        <AnimatePresence initial={false}>
          {firstImage ? (
            <motion.div
              className={cn(
                "absolute inset-0 z-20 h-full w-full flex-shrink-0 overflow-hidden rounded-2xl select-none",
                firstImageClassName
              )}
              style={{ clipPath }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt="Before comparison"
                src={firstImage}
                className={cn(
                  "absolute inset-0 z-20 h-full w-full flex-shrink-0 rounded-2xl select-none",
                  firstImageClassName
                )}
                draggable={false}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {secondImage ? (
          <motion.img
            className={cn(
              "absolute top-0 left-0 z-[19] h-full w-full rounded-2xl select-none",
              secondImageClassname
            )}
            alt="After comparison"
            src={secondImage}
            draggable={false}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const MemoizedSparklesCore = React.memo(SparklesCore);
