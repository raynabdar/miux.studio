"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface InteractiveGridProps extends React.ComponentProps<"svg"> {
  /** Side of a cell, in pixels. */
  cellSize?: number;
}

/**
 * A grid whose cells light up under the pointer and fade out behind it, like
 * a trail. It fills its positioned parent and follows the pointer over that
 * parent, so the content on top stays clickable. The cells take the text
 * color.
 */
export function InteractiveGrid({
  cellSize = 40,
  className,
  ...props
}: InteractiveGridProps) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [size, setSize] = React.useState({ columns: 0, rows: 0 });
  const activeIndexRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;

    const setActiveCell = (nextIndex: number | null) => {
      const prevIndex = activeIndexRef.current;
      if (prevIndex === nextIndex) return;
      if (prevIndex !== null) {
        const prevRect = svg.children.item(prevIndex);
        prevRect?.removeAttribute("data-active");
      }
      if (nextIndex !== null) {
        const nextRect = svg.children.item(nextIndex);
        nextRect?.setAttribute("data-active", "true");
      }
      activeIndexRef.current = nextIndex;
    };

    const updateSize = () => {
      const { width, height } = svg.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      activeIndexRef.current = null;
      setSize({
        columns: Math.ceil(width / cellSize),
        rows: Math.ceil(height / cellSize),
      });
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(svg);

    function updateFromPointer(event: PointerEvent) {
      const bounds = svg!.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const column = Math.floor((event.clientX - bounds.left) / cellSize);
      const row = Math.floor((event.clientY - bounds.top) / cellSize);
      const columns = Math.ceil(bounds.width / cellSize);
      const rows = Math.ceil(bounds.height / cellSize);
      setActiveCell(
        column >= 0 && row >= 0 && column < columns && row < rows
          ? row * columns + column
          : null,
      );
    }

    function onPointerMove(event: PointerEvent) {
      updateFromPointer(event);
    }

    function onPointerDown(event: PointerEvent) {
      updateFromPointer(event);
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        setActiveCell(null);
      }
    }

    function onPointerLeave() {
      setActiveCell(null);
    }

    parent.addEventListener("pointermove", onPointerMove, { passive: true });
    parent.addEventListener("pointerdown", onPointerDown, { passive: true });
    parent.addEventListener("pointerup", onPointerUp, { passive: true });
    parent.addEventListener("pointercancel", onPointerLeave, { passive: true });
    parent.addEventListener("pointerleave", onPointerLeave);
    return () => {
      resizeObserver.disconnect();
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerdown", onPointerDown);
      parent.removeEventListener("pointerup", onPointerUp);
      parent.removeEventListener("pointercancel", onPointerLeave);
      parent.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [cellSize]);

  return (
    <svg
      ref={svgRef}
      data-slot="interactive-grid"
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full text-foreground",
        className,
      )}
      {...props}
    >
      {Array.from({ length: size.columns * size.rows }, (_, index) => (
        <rect
          key={index}
          x={(index % size.columns) * cellSize}
          y={Math.floor(index / size.columns) * cellSize}
          width={cellSize}
          height={cellSize}
          fill="currentColor"
          stroke="currentColor"
          strokeOpacity={0.1}
          // Smoothly light up on hover, linger briefly, then glide out.
          className="transition-[fill-opacity] duration-[1400ms] delay-75 ease-[cubic-bezier(0.22,1,0.36,1)] [fill-opacity:0] data-[active=true]:delay-0 data-[active=true]:duration-150 data-[active=true]:[fill-opacity:0.16] motion-reduce:transition-none"
        />
      ))}
    </svg>
  );
}

export default InteractiveGrid;
