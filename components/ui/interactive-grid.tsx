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
  const [active, setActive] = React.useState<number | null>(null);

  React.useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!svg || !parent) return;

    const updateSize = () => {
      const { width, height } = svg.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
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
      setActive(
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
        setActive(null);
      }
    }

    function onPointerLeave() {
      setActive(null);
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
          // Light up at once, then fade out slowly once the pointer has left.
          className={cn(
            "transition-[fill-opacity] ease-out motion-reduce:transition-none",
            index === active
              ? "duration-0 [fill-opacity:0.15]"
              : "duration-1000 [fill-opacity:0]",
          )}
        />
      ))}
    </svg>
  );
}

export default InteractiveGrid;
