'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

export type FadeContentEffect = 'fade' | 'focus' | 'develop' | 'dissolve' | 'mist' | 'pixel';
export type FadeContentStaggerFrom = 'start' | 'end' | 'center' | 'edges' | 'random';

export interface FadeContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  container?: Element | string | null;
  effect?: FadeContentEffect;
  blur?: boolean | number;
  duration?: number;
  ease?: string;
  delay?: number;
  threshold?: number;
  initialOpacity?: number;
  stagger?: number;
  staggerFrom?: FadeContentStaggerFrom;
  trigger?: 'scroll' | 'mount';
  once?: boolean;
  exit?: boolean;
  scrub?: boolean | number;
  disappearAfter?: number;
  disappearDuration?: number;
  disappearEase?: string;
  onStart?: () => void;
  onComplete?: () => void;
  onDisappearanceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

const toSeconds = (value: number) => (typeof value === 'number' && value > 10 ? value / 1000 : value);

/**
 * Lightweight zero-dependency scroll reveal powered by native IntersectionObserver
 * and GPU-composited CSS transitions (zero GSAP/ScrollTrigger layout thrashing).
 */
const FadeContent = ({
  children,
  container,
  blur = false,
  duration = 0.65,
  delay = 0,
  threshold = 0.08,
  initialOpacity = 0,
  trigger = 'scroll',
  once = true,
  onStart,
  onComplete,
  className = '',
  style,
  // Accept legacy GSAP props without forwarding them to the DOM node
  effect: _effect,
  ease: _ease,
  stagger: _stagger,
  staggerFrom: _staggerFrom,
  exit: _exit,
  scrub: _scrub,
  disappearAfter: _disappearAfter,
  disappearDuration: _disappearDuration,
  disappearEase: _disappearEase,
  onDisappearanceComplete: _onDisappearanceComplete,
  ...props
}: FadeContentProps) => {
  void _effect;
  void _ease;
  void _stagger;
  void _staggerFrom;
  void _exit;
  void _scrub;
  void _disappearAfter;
  void _disappearDuration;
  void _disappearEase;
  void _onDisappearanceComplete;

  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(trigger === 'mount');
  const [settled, setSettled] = useState(false);
  const callbacksRef = useRef({ onStart, onComplete });

  useEffect(() => {
    callbacksRef.current = { onStart, onComplete };
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce || trigger === 'mount') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- immediate reveal for reduced-motion / mount trigger
      setVisible(true);
      setSettled(true);
      callbacksRef.current.onComplete?.();
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setSettled(true);
      return;
    }

    const root: Element | null =
      typeof container === 'string'
        ? document.querySelector(container)
        : container instanceof Element
          ? container
          : null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            callbacksRef.current.onStart?.();
            setVisible(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setVisible(false);
            setSettled(false);
          }
        }
      },
      {
        root,
        rootMargin: '80px 0px',
        threshold: Math.min(Math.max(threshold, 0), 1),
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [container, once, threshold, trigger]);

  const seconds = Math.max(toSeconds(duration) || 0.6, 0.05);
  const delaySec = Math.max(toSeconds(delay) || 0, 0);
  const blurPx = blur === true ? 6 : Math.max(Number(blur) || 0, 0);

  const transitionStyle: CSSProperties = settled
    ? { ...style }
    : {
        opacity: visible ? 1 : Math.min(Math.max(Number(initialOpacity) || 0, 0), 1),
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
        filter: blurPx > 0 ? (visible ? 'blur(0px)' : `blur(${blurPx}px)`) : undefined,
        transition: `opacity ${seconds}s cubic-bezier(0.22, 1, 0.36, 1) ${delaySec}s, transform ${seconds}s cubic-bezier(0.22, 1, 0.36, 1) ${delaySec}s${
          blurPx > 0 ? `, filter ${seconds}s cubic-bezier(0.22, 1, 0.36, 1) ${delaySec}s` : ''
        }`,
        willChange: visible ? 'auto' : 'opacity, transform',
        ...style,
      };

  return (
    <div
      ref={ref}
      className={className}
      style={transitionStyle}
      onTransitionEnd={(e) => {
        if (e.target === ref.current && visible && !settled) {
          setSettled(true);
          callbacksRef.current.onComplete?.();
        }
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default FadeContent;
