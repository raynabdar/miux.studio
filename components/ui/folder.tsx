"use client";

import {
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";

export interface FolderItem {
  title?: string;
  description?: string;
  image?: string;
  alt?: string;
  href?: string;
  rating?: number;
  content?: ReactNode;
}

export type FolderEntry = FolderItem | string | number | ReactElement;

export interface FolderProps {
  items?: FolderEntry[];
  label?: string;
  mode?: "flap" | "book";
  variant?: "solid" | "glass" | "matte";
  color?: string;
  paperColor?: string;
  tabPosition?: "left" | "center" | "right";
  layout?: "spread" | "stack" | "row";
  size?: number;
  openOn?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onItemClick?: (item: FolderEntry, index: number) => void;
  onItemDrop?: (item: FolderEntry, index: number, inside: boolean) => void;
  draggable?: boolean;
  zoomOnClick?: boolean;
  peek?: boolean;
  intro?: boolean;
  tilt?: number;
  bounce?: number;
  speed?: number;
  frost?: number;
  closeOnOutsideClick?: boolean;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function isFolderItem(entry: FolderEntry): entry is FolderItem {
  return (
    typeof entry === "object" &&
    entry !== null &&
    !isValidElement(entry)
  );
}

/**
 * Pure GSAP + GPU-accelerated CSS 3D frosted-glass Folder.
 * Zero WebGL contexts, zero offscreen canvases, zero texture uploads.
 * Features weighted, smoothly delayed hover response and direct "View Project" navigation.
 */
export const Folder = ({
  items = [],
  label,
  color = "#f97316",
  paperColor = "#fffdfc",
  tabPosition = "right",
  size = 2.65,
  openOn = "click",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  peek = true,
  speed = 0.72,
  closeOnOutsideClick = true,
  className = "",
  style,
}: FolderProps) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const folderHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardHoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  // Clean up hover settle timers on unmount
  useEffect(() => {
    return () => {
      if (folderHoverTimerRef.current) clearTimeout(folderHoverTimerRef.current);
      if (cardHoverTimerRef.current) clearTimeout(cardHoverTimerRef.current);
    };
  }, []);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!isOpen || !closeOnOutsideClick) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        setOpenState(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenState(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeOnOutsideClick, setOpenState]);

  const scaleFactor = Math.max(0.85, Math.min(size / 2.0, 1.45));
  const folderWidth = Math.round(284 * scaleFactor);
  const folderHeight = Math.round(202 * scaleFactor);
  const cardWidth = Math.round(162 * scaleFactor);
  const cardHeight = Math.round(196 * scaleFactor);

  // Compute deterministic fan positions for 1..4+ cards
  const cardTargets = useMemo(() => {
    const count = items.length;
    if (count === 0) return [];
    return items.map((_, index) => {
      const mid = (count - 1) / 2;
      const offset = index - mid;
      const spreadX =
        count <= 3
          ? offset * (cardWidth * 0.78)
          : offset * (cardWidth * 0.6);
      const arcY = -Math.round(122 * scaleFactor) + Math.abs(offset) * 18;
      const rot = offset * (count <= 3 ? 8.5 : 6.5);

      const restX = offset * 10;
      const restY = -10 + Math.abs(offset) * 3;
      const restRot = offset * 3.5;

      const peekX = offset * 20;
      const peekY = -28 + Math.abs(offset) * 5;
      const peekRot = offset * 5.2;

      return {
        open: { x: spreadX, y: arcY, rotation: rot, scale: 1 },
        peek: { x: peekX, y: peekY, rotation: peekRot, scale: 0.94 },
        rest: { x: restX, y: restY, rotation: restRot, scale: 0.88 },
      };
    });
  }, [items, cardWidth, scaleFactor]);

  // Animate flap + cards smoothly with GSAP — longer, weighted easing so hover feels silky & unhurried
  useEffect(() => {
    const baseDur = Math.max(0.42, 0.58 / Math.max(speed, 0.3));
    const hoverSettleDur = baseDur * 1.28;
    const flap = flapRef.current;

    if (flap) {
      gsap.to(flap, {
        rotateX: isOpen ? -38 : hovered && peek ? -14 : 0,
        y: isOpen ? 6 : 0,
        duration: isOpen ? baseDur : hoverSettleDur,
        ease: isOpen ? "power3.out" : "expo.out",
        overwrite: "auto",
        force3D: true,
      });
    }

    cardTargets.forEach((target, index) => {
      const el = cardRefs.current[index];
      if (!el) return;
      const isCardHovered = isOpen && hoveredCard === index;
      const pose = isOpen
        ? target.open
        : hovered && peek
          ? target.peek
          : target.rest;

      gsap.to(el, {
        x: pose.x,
        y: isCardHovered ? pose.y - 16 : pose.y,
        rotation: isCardHovered ? pose.rotation * 0.28 : pose.rotation,
        scale: isCardHovered ? pose.scale * 1.055 : pose.scale,
        duration: isCardHovered ? 0.55 : hoverSettleDur,
        ease: isOpen && !isCardHovered ? "power3.out" : "expo.out",
        overwrite: "auto",
        force3D: true,
      });
    });
  }, [isOpen, hovered, hoveredCard, peek, speed, cardTargets]);

  const handleFolderEnter = () => {
    if (folderHoverTimerRef.current) {
      clearTimeout(folderHoverTimerRef.current);
      folderHoverTimerRef.current = null;
    }
    folderHoverTimerRef.current = setTimeout(() => {
      setHovered(true);
      if (openOn === "hover") setOpenState(true);
    }, 65);
  };

  const handleFolderLeave = () => {
    if (folderHoverTimerRef.current) {
      clearTimeout(folderHoverTimerRef.current);
      folderHoverTimerRef.current = null;
    }
    if (cardHoverTimerRef.current) {
      clearTimeout(cardHoverTimerRef.current);
      cardHoverTimerRef.current = null;
    }
    // Gentle delayed settle when cursor moves away or stops
    folderHoverTimerRef.current = setTimeout(() => {
      setHovered(false);
      setHoveredCard(null);
      if (openOn === "hover") setOpenState(false);
    }, 180);
  };

  const handleCardEnter = (index: number) => {
    if (!isOpen) return;
    if (cardHoverTimerRef.current) {
      clearTimeout(cardHoverTimerRef.current);
      cardHoverTimerRef.current = null;
    }
    cardHoverTimerRef.current = setTimeout(() => {
      setHoveredCard(index);
    }, 55);
  };

  const handleCardLeave = (index: number) => {
    if (cardHoverTimerRef.current) {
      clearTimeout(cardHoverTimerRef.current);
      cardHoverTimerRef.current = null;
    }
    cardHoverTimerRef.current = setTimeout(() => {
      setHoveredCard((prev) => (prev === index ? null : prev));
    }, 150);
  };

  const tabAlignmentClass =
    tabPosition === "left"
      ? "left-6"
      : tabPosition === "center"
        ? "left-1/2 -translate-x-1/2"
        : "right-6";

  return (
    <div
      ref={rootRef}
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
      style={{
        width: `${folderWidth}px`,
        height: `${folderHeight}px`,
        perspective: "1200px",
        ...style,
      }}
      onMouseEnter={handleFolderEnter}
      onMouseLeave={handleFolderLeave}
    >
      {/* Back Folder Shell + Top Tab */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={
          label
            ? `${label} folder — click to ${isOpen ? "close" : "open"}`
            : "Folder"
        }
        onClick={() => setOpenState(!isOpen)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpenState(!isOpen);
          }
        }}
        className="absolute inset-0 cursor-pointer rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
        style={{
          background: `linear-gradient(155deg, ${color} 0%, #ea580c 100%)`,
          boxShadow:
            "0 24px 48px -18px rgba(234, 88, 12, 0.44), inset 0 1px 1px rgba(255, 255, 255, 0.48)",
        }}
      >
        {/* Folder Tab */}
        <div
          className={`absolute -top-8 flex h-10 items-center rounded-t-[18px] px-5 text-xs font-bold tracking-[0.06em] text-white uppercase shadow-sm ${tabAlignmentClass}`}
          style={{
            background: `linear-gradient(180deg, ${color} 0%, #f97316 100%)`,
          }}
        >
          {label ?? "Projects"}
        </div>
      </div>

      {/* Project Cards Layer */}
      <div
        className="pointer-events-none absolute inset-0 flex items-end justify-center pb-5"
        style={{ zIndex: isOpen ? 20 : 10 }}
      >
        {items.map((entry, index) => {
          const item = isFolderItem(entry) ? entry : null;
          const title =
            item?.title ??
            (typeof entry === "string" ? entry : `Project ${index + 1}`);
          const image = item?.image;
          const href = item?.href;
          const isTopCard = hoveredCard === index;

          const cardInner = (
            <div
              className="group/card relative flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-[#141414]/12 shadow-[0_16px_34px_-14px_rgba(20,20,20,0.38)] transition-shadow duration-500 hover:shadow-[0_24px_46px_-14px_rgba(234,88,12,0.44)]"
              style={{ backgroundColor: paperColor }}
            >
              {/* Thumbnail */}
              <div className="relative flex-1 overflow-hidden bg-[#ECEAE3]">
                {image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={image}
                    alt={item?.alt ?? title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-orange-100 to-amber-50" />
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/45 to-transparent" />
              </div>

              {/* Card footer with title & clear View Project action */}
              <div className="flex flex-col gap-1.5 bg-white px-3.5 py-3 text-left">
                <span className="truncate text-xs font-bold tracking-tight text-[#141414] sm:text-[13px]">
                  {title}
                </span>
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#141414] px-3 py-1 text-[10px] font-bold tracking-wide text-[#FFFBF5] transition-colors duration-300 group-hover/card:bg-orange-600">
                  <span>View Project</span>
                  <ArrowUpRightIcon
                    size={11}
                    className="inline-flex shrink-0 items-center justify-center transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          );

          return (
            <div
              key={`${title}-${index}`}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              onMouseEnter={() => handleCardEnter(index)}
              onMouseLeave={() => handleCardLeave(index)}
              className="absolute bottom-5 origin-bottom will-change-transform"
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                zIndex: isTopCard ? 40 : 10 + index,
                pointerEvents: isOpen ? "auto" : "none",
              }}
            >
              {href ? (
                <Link
                  href={href}
                  onClick={(event) => {
                    event.stopPropagation();
                    onItemClick?.(entry, index);
                  }}
                  aria-label={`View Project: ${title}`}
                  className="block h-full w-full rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {cardInner}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onItemClick?.(entry, index);
                  }}
                  className="block h-full w-full cursor-pointer rounded-[20px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {cardInner}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Front Frosted-Glass Flap (CSS 3D + GSAP GPU transform; project count pill removed) */}
      <div
        ref={flapRef}
        onClick={() => setOpenState(!isOpen)}
        className="absolute inset-x-0 bottom-0 z-[15] flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border border-white/55 px-6 py-5 will-change-transform"
        style={{
          height: `${Math.round(folderHeight * 0.78)}px`,
          transformOrigin: "bottom center",
          background:
            "linear-gradient(155deg, rgba(255, 165, 92, 0.74) 0%, rgba(249, 115, 22, 0.64) 55%, rgba(234, 88, 12, 0.74) 100%)",
          backdropFilter: "blur(16px) saturate(1.55)",
          WebkitBackdropFilter: "blur(16px) saturate(1.55)",
          boxShadow:
            "inset 0 1px 1px rgba(255, 255, 255, 0.72), inset 0 -1px 1px rgba(124, 45, 18, 0.25), 0 16px 34px -12px rgba(234, 88, 12, 0.42)",
        }}
      >
        <div className="flex items-center justify-end">
          <span className="text-[11px] font-semibold tracking-wide text-white/90">
            {isOpen ? "Click card to view" : "Click to open"}
          </span>
        </div>

        <div className="flex items-end justify-between text-white">
          <span className="text-lg font-bold tracking-tight drop-shadow-sm sm:text-xl">
            {label ?? "Selected Work"}
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/25 text-white transition-transform duration-500 ease-out">
            <ArrowUpRightIcon size={15} aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default Folder;
