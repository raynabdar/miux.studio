"use client";

import { useId, useMemo } from "react";
import { motion } from "framer-motion";
import DottedMap from "dotted-map";
import { cn } from "@/lib/utils";

export interface WorldMapDot {
  start: { lat: number; lng: number; label?: string };
  end: { lat: number; lng: number; label?: string };
}

export interface WorldMapProps {
  dots?: WorldMapDot[];
  lineColor?: string;
  dotColor?: string;
  backgroundColor?: string;
  className?: string;
}

export const STUDIO_MAP_DOTS: WorldMapDot[] = [
  {
    start: { lat: 23.8103, lng: 90.4125, label: "Dhaka" },
    end: { lat: 25.2048, lng: 55.2708, label: "Dubai" },
  },
  {
    start: { lat: 23.8103, lng: 90.4125, label: "Dhaka" },
    end: { lat: 1.3521, lng: 103.8198, label: "Singapore" },
  },
  {
    start: { lat: 23.8103, lng: 90.4125, label: "Dhaka" },
    end: { lat: 51.5074, lng: -0.1278, label: "London" },
  },
  {
    start: { lat: 51.5074, lng: -0.1278, label: "London" },
    end: { lat: 40.7128, lng: -74.006, label: "New York" },
  },
  {
    start: { lat: 1.3521, lng: 103.8198, label: "Singapore" },
    end: { lat: 35.6762, lng: 139.6503, label: "Tokyo" },
  },
  {
    start: { lat: 1.3521, lng: 103.8198, label: "Singapore" },
    end: { lat: -33.8688, lng: 151.2093, label: "Sydney" },
  },
];

const projectPoint = (lat: number, lng: number) => {
  const x = (lng + 180) * (800 / 360);
  const y = (90 - lat) * (400 / 180);
  return { x, y };
};

const createCurvedPath = (
  start: { x: number; y: number },
  end: { x: number; y: number }
) => {
  const midX = (start.x + end.x) / 2;
  const midY = Math.min(start.y, end.y) - 50;
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
};

export function WorldMap({
  dots = STUDIO_MAP_DOTS,
  lineColor = "#f97316",
  dotColor = "#14141438",
  backgroundColor = "transparent",
  className,
}: WorldMapProps) {
  const gradientId = useId().replace(/:/g, "");

  const svgDataUrl = useMemo(() => {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    const svgMap = map.getSVG({
      radius: 0.22,
      color: dotColor,
      shape: "circle",
      backgroundColor,
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`;
  }, [dotColor, backgroundColor]);

  return (
    <div
      className={cn(
        "relative aspect-[2/1] w-full overflow-hidden rounded-2xl bg-white font-sans",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={svgDataUrl}
        className="pointer-events-none h-full w-full select-none object-contain [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
        alt="Global client presence map"
        height={495}
        width={1056}
        draggable={false}
      />
      <svg
        viewBox="0 0 800 400"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      >
        <defs>
          <linearGradient
            id={`path-gradient-${gradientId}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="8%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="92%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          return (
            <g key={`path-group-${i}`}>
              <motion.path
                d={createCurvedPath(startPoint, endPoint)}
                fill="none"
                stroke={`url(#path-gradient-${gradientId})`}
                strokeWidth="1.25"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 1,
                  delay: 0.25 * i,
                  ease: "easeOut",
                }}
              />
            </g>
          );
        })}

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          return (
            <g key={`points-group-${i}`}>
              <g>
                <circle cx={startPoint.x} cy={startPoint.y} r="2.25" fill={lineColor} />
                <circle
                  cx={startPoint.x}
                  cy={startPoint.y}
                  r="2.25"
                  fill={lineColor}
                  opacity="0.5"
                >
                  <animate
                    attributeName="r"
                    from="2"
                    to="8"
                    dur="1.8s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.5"
                    to="0"
                    dur="1.8s"
                    begin="0s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
              <g>
                <circle cx={endPoint.x} cy={endPoint.y} r="2.25" fill={lineColor} />
                <circle
                  cx={endPoint.x}
                  cy={endPoint.y}
                  r="2.25"
                  fill={lineColor}
                  opacity="0.5"
                >
                  <animate
                    attributeName="r"
                    from="2"
                    to="8"
                    dur="1.8s"
                    begin="0.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from="0.5"
                    to="0"
                    dur="1.8s"
                    begin="0.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
