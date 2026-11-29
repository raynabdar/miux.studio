"use client";

import * as React from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export type BentoFeatureKey = "connect" | "performance" | "action" | "assets" | "flow";

export interface BentoFeatureCopy {
  title: string;
  description: string;
}

export interface BentoFeaturesProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Section headline */
  heading?: React.ReactNode;
  /** Override the copy of any card */
  features?: Partial<Record<BentoFeatureKey, BentoFeatureCopy>>;
  /** Accent color used by every illustration (any CSS color) */
  accent?: string;
  /** Your mark, shown on the highlighted tiles (defaults to a simple glyph) */
  logo?: React.ReactNode;
  /** Label next to the pulsing dot on the gauge card */
  liveLabel?: string;
  /** Label of the button on the action card */
  actionLabel?: string;
  /** Five chip labels on the flow card */
  flowLabels?: [string, string, string, string, string];
  /** Font stack for the headline and card titles */
  fontFamily?: string;
  /** Wrapper element tag (use "div" when embedding inside an existing section) */
  as?: "section" | "div";
}

const DEFAULT_COPY: Record<BentoFeatureKey, BentoFeatureCopy> = {
  connect: {
    title: "Every tool, connected",
    description: "CMS, analytics, CRM, and payments. Integrated cleanly so your whole stack moves as one.",
  },
  performance: {
    title: "Speed that converts",
    description: "Sub-second loads and crisp Core Web Vitals, measured live. Built to win search and attention.",
  },
  action: {
    title: "Launch in one click",
    description: "Clean production deploys, automated checks, and zero fragile handoffs.",
  },
  assets: {
    title: "All your brand assets, unified",
    description: "Identity, design systems, web apps, and motion — engineered side by side in one system.",
  },
  flow: {
    title: "Built to scale while you grow",
    description: "Content, metrics, and campaigns stay effortless to update as your business expands.",
  },
};

const mix = (pct: number, other: string) =>
  `color-mix(in srgb, var(--bf-accent) ${pct}%, ${other})`;

const STYLES = `
@keyframes bf-ping { 0% { transform: scale(1); opacity: .6 } 75%, 100% { transform: scale(2.4); opacity: 0 } }
@keyframes bf-halo { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.09); opacity: .55 } }
@keyframes bf-float { 0%, 100% { transform: translateY(0) rotate(var(--bf-r, 0deg)) } 50% { transform: translateY(-7px) rotate(calc(var(--bf-r, 0deg) + 5deg)) } }
@keyframes bf-dash { from { stroke-dashoffset: 116 } to { stroke-dashoffset: 0 } }
@keyframes bf-breathe { 0%, 100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.06); opacity: .8 } }
@keyframes bf-cursor {
  0% { transform: translate(124px, 86px); opacity: 0 }
  10% { opacity: 1 }
  38%, 42% { transform: translate(50px, 9px) scale(1) }
  46% { transform: translate(50px, 9px) scale(.84) }
  52%, 68% { transform: translate(50px, 9px) scale(1); opacity: 1 }
  100% { transform: translate(130px, 78px); opacity: 0 }
}
@keyframes bf-press { 0%, 43% { transform: scale(1) } 47% { transform: scale(.95) } 57%, 100% { transform: scale(1) } }
@keyframes bf-ripple { 0%, 45% { transform: scale(1); opacity: 0 } 47% { opacity: .6 } 72%, 100% { transform: scale(1.32, 1.85); opacity: 0 } }
.bf-root [data-bf-anim] { animation-play-state: paused; }
.bf-root[data-inview="true"] [data-bf-anim] { animation-play-state: running; }
.bf-origin { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .bf-root [data-bf-anim] { animation: none !important; }
  .bf-root [data-bf-enter] { transition: none !important; }
}
`;

function DefaultLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-[52%] w-[52%]" aria-hidden="true">
      <g fill={mix(24, "#1c0a00")}>
        <rect x="3.5" y="13" width="4.4" height="7.5" rx="2.2" />
        <rect x="9.8" y="8.5" width="4.4" height="12" rx="2.2" />
        <rect x="16.1" y="3.5" width="4.4" height="17" rx="2.2" />
      </g>
    </svg>
  );
}

function AccentTile({
  size,
  radius,
  children,
}: {
  size: number;
  radius: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(150deg, ${mix(72, "#fff")}, var(--bf-accent) 55%, ${mix(88, "#7c2d12")})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 6px ${mix(60, "#431407")}, 0 10px 24px -8px ${mix(72, "transparent")}`,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------- 1 · connected stack ------------------------------- */

const APP_GLYPHS: React.ReactNode[] = [
  <svg key="a" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <path d="M14 5 23 21H5z" fill="none" stroke="#fb923c" strokeWidth="2.6" strokeLinejoin="round" />
  </svg>,
  <svg key="b" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <circle cx="11" cy="14" r="6.5" fill="#f97316" />
    <circle cx="17" cy="14" r="6.5" fill="#fdba74" fillOpacity=".88" />
  </svg>,
  <svg key="c" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <path d="M4 17c3.5-9 6.5-9 10 0s6.5 9 10 0" fill="none" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
  </svg>,
  <svg key="d" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <circle cx="14" cy="14" r="8.5" fill="none" stroke="#ea580c" strokeWidth="2.4" />
    <circle cx="14" cy="14" r="3.4" fill="#fb923c" />
  </svg>,
  <svg key="e" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <path d="M14 5v18M5 14h18" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
  </svg>,
  <svg key="f" viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
    <rect x="6" y="6" width="7" height="7" rx="2" fill="#f97316" />
    <rect x="15" y="6" width="7" height="7" rx="2" fill="#fdba74" fillOpacity=".65" />
    <rect x="6" y="15" width="7" height="7" rx="2" fill="#fdba74" fillOpacity=".65" />
    <rect x="15" y="15" width="7" height="7" rx="2" fill="#ea580c" />
  </svg>,
];

const TILE = 52;
const STEP = 92;

function ConnectArt({ logo }: { logo: React.ReactNode }) {
  const n = APP_GLYPHS.length;
  const keyframes = React.useMemo(() => {
    let kf = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 100;
      const b = ((i + 0.6) / n) * 100;
      kf += `${a.toFixed(3)}%, ${b.toFixed(3)}% { transform: translateX(${-i * STEP}px); } `;
    }
    kf += `100% { transform: translateX(${-n * STEP}px); }`;
    return `@keyframes bf-track { ${kf} }`;
  }, [n]);
  const tiles = [...APP_GLYPHS, ...APP_GLYPHS, ...APP_GLYPHS, ...APP_GLYPHS];
  const mask =
    "linear-gradient(90deg, transparent 0%, #000 18%, #000 calc(50% - 68px), transparent calc(50% - 58px), transparent calc(50% + 58px), #000 calc(50% + 68px), #000 82%, transparent 100%)";

  return (
    <div className="absolute inset-0">
      <style>{keyframes}</style>
      <div className="absolute inset-0 scale-[0.86] sm:scale-100" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div
          className="absolute left-1/2 top-1/2"
          style={{ marginLeft: -(n * STEP + TILE / 2), marginTop: -TILE / 2 }}
        >
          <div
            data-bf-anim
            className="flex"
            style={{
              gap: STEP - TILE,
              animation: `bf-track ${n * 1.9}s cubic-bezier(.7,0,.25,1) infinite`,
            }}
          >
            {tiles.map((glyph, i) => (
              <div
                key={i}
                className="flex shrink-0 items-center justify-center rounded-[15px] bg-[#141414] shadow-[0_8px_18px_-8px_rgba(234,88,12,0.45),inset_0_1px_0_rgba(255,255,255,0.1)] ring-1 ring-orange-500/20"
                style={{ width: TILE, height: TILE }}
              >
                {glyph}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.86] sm:scale-100">
        <span
          data-bf-anim
          className="absolute left-1/2 top-1/2 -ml-[66px] -mt-[66px] h-[132px] w-[132px] rounded-[36px]"
          style={{ background: mix(14, "transparent"), animation: "bf-halo 3.2s ease-in-out infinite" }}
        />
        <span
          data-bf-anim
          className="absolute left-1/2 top-1/2 -ml-[54px] -mt-[54px] h-[108px] w-[108px] rounded-[30px]"
          style={{
            background: mix(24, "transparent"),
            animation: "bf-halo 3.2s ease-in-out .35s infinite",
          }}
        />
        <AccentTile size={84} radius={24}>
          {logo}
        </AccentTile>
      </div>
    </div>
  );
}

/* ----------------------------------- 2 · live gauge ----------------------------------- */

const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };

function roundCoord(value: number) {
  return Number(value.toFixed(2));
}

function gaugePoint(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [
    roundCoord(GAUGE.cx + r * Math.cos(a)),
    roundCoord(GAUGE.cy + r * Math.sin(a)),
  ] as const;
}

function useTween(target: number, ms = 1000) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function GaugeArt({ value, liveLabel }: { value: number; liveLabel: string }) {
  const shown = useTween(value);
  const span = 180 / GAUGE.segments;
  const fade = "linear-gradient(to bottom, #000 62%, transparent 98%)";
  const shades = [
    mix(62, "#431407"),
    mix(82, "#7c2d12"),
    "var(--bf-accent)",
    mix(82, "#ffedd5"),
    mix(62, "#fff7ed"),
  ];

  return (
    <div className="absolute inset-0">
      <div className="absolute left-4 top-3.5 flex items-center gap-2 text-xs font-medium text-[#141414]/80 sm:left-5 sm:top-4 sm:text-[13px]">
        <span className="relative flex h-2.5 w-2.5">
          <span
            data-bf-anim
            className="absolute inset-0 rounded-full"
            style={{ background: "var(--bf-accent)", animation: "bf-ping 1.8s cubic-bezier(0,0,.2,1) infinite" }}
          />
          <span className="relative h-2.5 w-2.5 rounded-full" style={{ background: "var(--bf-accent)" }} />
        </span>
        {liveLabel}
      </div>
      <div
        className="absolute right-4 top-3.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums sm:right-5 sm:top-4 sm:text-[12px]"
        style={{ color: "#c2410c", background: mix(14, "transparent") }}
      >
        +{(shown * 18).toFixed(1)}%
      </div>

      <div
        className="absolute inset-x-0 bottom-0 flex justify-center"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <svg viewBox="0 0 260 150" className="w-[244px] max-w-[90%] text-[#141414] sm:w-[278px]" aria-hidden="true">
          {shades.map((color, i) => {
            const a0 = 180 + i * span + 1.2;
            const a1 = 180 + (i + 1) * span - 1.2;
            const [x0, y0] = gaugePoint(a0, GAUGE.r);
            const [x1, y1] = gaugePoint(a1, GAUGE.r);
            const lit = value * GAUGE.segments > i + 0.15;
            return (
              <path
                key={i}
                d={`M${x0} ${y0} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x1} ${y1}`}
                fill="none"
                strokeWidth="30"
                style={{
                  stroke: color,
                  opacity: lit ? 1 : 0.24,
                  transition: "opacity .7s ease",
                }}
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            fill="#F6F5F0"
            stroke="rgba(20,20,20,0.1)"
            strokeWidth="1"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const [x0, y0] = gaugePoint(180 + i * 15, 62);
            const [x1, y1] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);
            return (
              <line
                key={i}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke="currentColor"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.16}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 36} ${GAUGE.cy} A36 36 0 0 1 ${GAUGE.cx + 36} ${GAUGE.cy} Z`}
            fill="#FFFFFF"
            stroke="rgba(20,20,20,0.08)"
            strokeWidth="1"
          />

          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${(-90 + value * 180).toFixed(2)}deg)`,
                transition: "transform 1.25s cubic-bezier(.3,1.5,.5,1)",
                filter: "drop-shadow(0 2px 3px rgba(20,20,20,.24))",
              }}
            >
              <path d="M-4.5 0 L-1 -84 Q0 -87 1 -84 L4.5 0 Z" fill="currentColor" fillOpacity=".88" />
            </g>
            <circle r="9" fill="#FFFFFF" stroke="#ea580c" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ---------------------------------- 3 · one-click action ---------------------------------- */

function ActionArt({ label }: { label: string }) {
  const loop = "4.4s";
  return (
    <div className="absolute inset-0 flex items-center justify-center scale-[0.88] sm:scale-100">
      <span
        data-bf-anim
        className="absolute h-9 w-44 translate-y-7 rounded-[100%] blur-xl"
        style={{ background: mix(48, "transparent"), animation: "bf-breathe 4.4s ease-in-out infinite" }}
      />
      <div className="relative">
        <span
          data-bf-anim
          className="absolute inset-0 rounded-full"
          style={{ border: "2px solid var(--bf-accent)", animation: `bf-ripple ${loop} ease-out infinite` }}
        />
        <div
          data-bf-anim
          className="relative inline-flex select-none items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-semibold text-white"
          style={{
            background: `linear-gradient(180deg, ${mix(86, "#fff")}, ${mix(90, "#c2410c")})`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(0,0,0,.12), 0 10px 22px -8px ${mix(85, "transparent")}`,
            textShadow: "0 1px 1px rgba(0,0,0,.18)",
            animation: `bf-press ${loop} ease-in-out infinite`,
          }}
        >
          <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3.5" y="2.5" width="13" height="15" rx="2.5" />
            <path d="M7 7h6M7 10.5h6M7 14h3.5" strokeLinecap="round" />
          </svg>
          {label}
        </div>
        <svg
          data-bf-anim
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-6 w-6"
          style={{
            animation: `bf-cursor ${loop} cubic-bezier(.5,0,.2,1) infinite`,
            filter: "drop-shadow(0 3px 4px rgba(0,0,0,.28))",
            transformOrigin: "2px 2px",
          }}
          aria-hidden="true"
        >
          <path
            d="M4 2.5 19.5 11l-6.8 1.9L10 19.8z"
            fill="#141414"
            stroke="#F6F5F0"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------ 4 · asset box ------------------------------------ */

const COINS: Array<{ x: number; y: number; size: number; color: string; glyph: string; r: number; d: number }> = [
  { x: -136, y: -86, size: 40, color: "#f59e0b", glyph: "✦", r: -12, d: 4.6 },
  { x: -84, y: -138, size: 34, color: "#fb923c", glyph: "◎", r: 8, d: 5.4 },
  { x: -26, y: -124, size: 46, color: "accent", glyph: "↗", r: -4, d: 5 },
  { x: 36, y: -154, size: 38, color: "#ea580c", glyph: "◆", r: 10, d: 4.2 },
  { x: 88, y: -120, size: 42, color: "#c2410c", glyph: "⚡", r: -8, d: 5.8 },
  { x: 140, y: -96, size: 34, color: "#292524", glyph: "#", r: 14, d: 4.9 },
];

function AssetsArt({ seen, font }: { seen: boolean; font: string }) {
  const shadeId = React.useId();
  const fade = "linear-gradient(to bottom, #000 70%, transparent 100%)";
  return (
    <div className="absolute inset-0" style={{ maskImage: fade, WebkitMaskImage: fade }}>
      <div
        data-bf-anim
        className="absolute inset-0"
        style={{ animation: "bf-breathe 6s ease-in-out infinite", transformOrigin: "50% 100%" }}
      >
        <span
          className="absolute bottom-0 left-1/2 h-[420px] w-[420px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: mix(18, "transparent") }}
        />
        <span
          className="absolute bottom-0 left-1/2 h-[330px] w-[330px] -translate-x-1/2 translate-y-1/2 rounded-full"
          style={{ background: mix(26, "transparent") }}
        />
        <span className="absolute bottom-0 left-1/2 h-[236px] w-[236px] -translate-x-1/2 translate-y-1/2 rounded-full bg-white" />
      </div>

      <div className="absolute bottom-0 left-1/2 z-10 origin-bottom scale-[0.78] min-[400px]:scale-[0.88] sm:scale-100">
        {COINS.map((coin, i) => {
          const color = coin.color === "accent" ? "var(--bf-accent)" : coin.color;
          return (
            <div
              key={i}
              data-bf-enter
              className="absolute"
              style={{
                left: coin.x - coin.size / 2,
                top: coin.y - coin.size / 2,
                width: coin.size,
                height: coin.size,
                opacity: seen ? 1 : 0,
                transform: seen
                  ? "translate(0, 0) scale(1)"
                  : `translate(${roundCoord(-coin.x * 0.8)}px, ${roundCoord(-coin.y - 10)}px) scale(.25)`,
                transition: `transform .95s cubic-bezier(.3,1.45,.5,1) ${(0.35 + i * 0.09).toFixed(2)}s, opacity .4s ease ${(0.35 + i * 0.09).toFixed(2)}s`,
              }}
            >
              <div
                data-bf-anim
                className="flex h-full w-full items-center justify-center rounded-full font-bold text-white ring-[3px] ring-white"
                style={{
                  ["--bf-r" as string]: `${coin.r}deg`,
                  fontFamily: font,
                  fontSize: roundCoord(coin.size * 0.44),
                  background: `radial-gradient(circle at 32% 26%, color-mix(in srgb, ${color} 70%, #fff), ${color} 58%, color-mix(in srgb, ${color} 78%, #000))`,
                  boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.28), 0 8px 16px -6px rgba(234,88,12,.35)",
                  animation: `bf-float ${coin.d}s ease-in-out ${(-i * 0.7).toFixed(2)}s infinite`,
                }}
              >
                {coin.glyph}
              </div>
            </div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 240 132"
        className="absolute bottom-[-22px] left-1/2 z-20 w-[236px] -translate-x-1/2 text-[#141414]"
        stroke="currentColor"
        strokeOpacity=".14"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f97316" stopOpacity=".04" />
            <stop offset="1" stopColor="#141414" stopOpacity=".09" />
          </linearGradient>
        </defs>
        <path d="M52 30h136l10 18H42z" fill="#FFFFFF" />
        <path d="M52 30h136l10 18H42z" fill="#141414" fillOpacity=".12" />
        <path d="M42 48 16 40l12-20 24 10z" fill="#FFFFFF" />
        <path d="M42 48 16 40l12-20 24 10z" fill="#f97316" fillOpacity=".05" />
        <path d="M198 48l28-14-14-20-24 16z" fill="#FFFFFF" />
        <path d="M198 48l28-14-14-20-24 16z" fill="#f97316" fillOpacity=".04" />
        <rect x="42" y="48" width="156" height="86" fill="#FFFFFF" />
        <rect x="42" y="48" width="156" height="86" fill={`url(#${shadeId})`} />
      </svg>
    </div>
  );
}

/* ------------------------------------ 5 · data flow ------------------------------------ */

const FLOW: Array<{ chip?: { x: number; y: number; w: number; color: string }; d: string; dot: [number, number] }> = [
  { chip: { x: 26, y: 50, w: 100, color: "#f59e0b" }, d: "M126 62H150Q160 62 160 72V84Q160 94 170 94H196", dot: [126, 62] },
  { chip: { x: 316, y: 26, w: 108, color: "#f97316" }, d: "M316 38H300Q290 38 290 48V78Q290 88 280 88H264", dot: [316, 38] },
  { chip: { x: 352, y: 96, w: 84, color: "#ea580c" }, d: "M352 108H264", dot: [352, 108] },
  { chip: { x: 328, y: 160, w: 86, color: "#fb923c" }, d: "M328 172H300Q290 172 290 162V138Q290 128 280 128H264", dot: [328, 172] },
  { chip: { x: 58, y: 150, w: 66, color: "#c2410c" }, d: "M124 162H150Q160 162 160 152V132Q160 122 170 122H196", dot: [124, 162] },
  { d: "M150 20H220Q230 20 230 30V74", dot: [150, 20] },
  { d: "M84 108H196", dot: [84, 108] },
];

function FlowArt({ labels, logo }: { labels: string[]; logo: React.ReactNode }) {
  const tileId = React.useId();
  return (
    <div className="absolute inset-0 flex items-center justify-center px-3">
      <svg viewBox="0 0 460 210" className="w-full max-w-[470px] text-[#141414]" aria-hidden="true">
        <defs>
          <linearGradient id={tileId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: mix(72, "#fff") }} />
            <stop offset=".55" style={{ stopColor: "var(--bf-accent)" }} />
            <stop offset="1" style={{ stopColor: mix(88, "#7c2d12") }} />
          </linearGradient>
        </defs>

        {FLOW.map((item, i) => (
          <g key={i}>
            <path d={item.d} fill="none" stroke="currentColor" strokeOpacity=".14" strokeWidth="1.5" strokeLinecap="round" />
            <path
              data-bf-anim
              d={item.d}
              fill="none"
              pathLength={100}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="11 100"
              style={{
                stroke: "var(--bf-accent)",
                animation: `bf-dash ${(2.6 + (i % 3) * 0.5).toFixed(2)}s linear ${(-i * 0.55).toFixed(2)}s infinite`,
              }}
            />
            <circle cx={item.dot[0]} cy={item.dot[1]} r="3" fill="#FFFFFF" stroke="#ea580c" strokeOpacity=".45" strokeWidth="1.5" />
          </g>
        ))}

        {FLOW.map((item, i) =>
          item.chip ? (
            <g key={`chip-${i}`}>
              <rect
                x={item.chip.x}
                y={item.chip.y}
                width={item.chip.w}
                height="24"
                rx="12"
                fill="#FFFFFF"
              />
              <rect
                x={item.chip.x}
                y={item.chip.y}
                width={item.chip.w}
                height="24"
                rx="12"
                fill={item.chip.color}
                fillOpacity=".15"
              />
              <text
                x={item.chip.x + item.chip.w / 2}
                y={item.chip.y + 12.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11.5"
                fontWeight="600"
                style={{ fill: `color-mix(in srgb, ${item.chip.color} 72%, #141414)` }}
              >
                {labels[i]}
              </text>
            </g>
          ) : null,
        )}

        <rect
          data-bf-anim
          x="184"
          y="62"
          width="92"
          height="92"
          rx="26"
          className="bf-origin"
          style={{ fill: mix(18, "transparent"), animation: "bf-halo 3.2s ease-in-out infinite" }}
        />
        <rect x="196" y="74" width="68" height="68" rx="19" fill={`url(#${tileId})`} />
        <rect x="196.5" y="74.5" width="67" height="67" rx="18.5" fill="none" stroke="#fff" strokeOpacity=".45" />
        <foreignObject x="196" y="74" width="68" height="68">
          <div className="flex h-full w-full items-center justify-center">{logo}</div>
        </foreignObject>
      </svg>
    </div>
  );
}

/* -------------------------------------- component -------------------------------------- */

const GAUGE_SEQUENCE = [0.74, 0.58, 0.9, 0.68];

export function BentoFeatures({
  heading = (
    <>
      Built to ship faster,
      <br />
      engineered to convert
    </>
  ),
  features,
  accent = "#f97316",
  logo,
  liveLabel = "Live performance",
  actionLabel = "Ship to production",
  flowLabels = ["Brand", "Design", "Next.js", "SEO", "Analytics"],
  fontFamily = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  as = "section",
  className,
  style,
  ...props
}: BentoFeaturesProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [inView, setInView] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const [gauge, setGauge] = React.useState(0.18);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const first = window.setTimeout(() => setGauge(GAUGE_SEQUENCE[0]), 350);
    if (still) return () => window.clearTimeout(first);
    const id = window.setInterval(() => {
      i = (i + 1) % GAUGE_SEQUENCE.length;
      setGauge(GAUGE_SEQUENCE[i]);
    }, 2700);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [inView]);

  const copy = { ...DEFAULT_COPY, ...features };
  const mark = logo ?? <DefaultLogo />;

  const enter = (index: number): React.HTMLAttributes<HTMLElement> & { "data-bf-enter": true } => {
    const delay = (index * 0.08).toFixed(2);
    return {
      "data-bf-enter": true,
      style: {
        opacity: seen ? 1 : 0,
        transform: seen ? "translate3d(0, 0, 0)" : "translate3d(0, 18px, 0)",
        filter: seen ? "blur(0px)" : "blur(6px)",
        transition: `opacity .7s ease ${delay}s, transform .8s cubic-bezier(.2,.7,.2,1) ${delay}s, filter .7s ease ${delay}s`,
      },
    };
  };

  const cards: Array<{ key: BentoFeatureKey; wide: boolean; art: React.ReactNode }> = [
    { key: "connect", wide: false, art: <ConnectArt logo={mark} /> },
    { key: "performance", wide: false, art: <GaugeArt value={gauge} liveLabel={liveLabel} /> },
    { key: "action", wide: false, art: <ActionArt label={actionLabel} /> },
    { key: "assets", wide: true, art: <AssetsArt seen={seen} font={fontFamily} /> },
    { key: "flow", wide: true, art: <FlowArt labels={flowLabels} logo={mark} /> },
  ];

  const Wrapper = as;

  return (
    <Wrapper
      ref={ref as never}
      data-inview={inView}
      className={cn("bf-root relative w-full text-[#141414]", className)}
      style={{ ["--bf-accent" as string]: accent, ...style }}
      {...props}
    >
      <style>{STYLES}</style>
      <div className="mx-auto max-w-[1150px]">
        <h2
          {...enter(0)}
          className="mx-auto max-w-2xl px-2 text-balance text-center text-[1.65rem] font-semibold leading-[1.1] tracking-[-0.04em] text-[#141414] sm:text-4xl md:text-[2.65rem]"
          style={{ ...enter(0).style, fontFamily }}
        >
          {heading}
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6">
          {cards.map((card, i) => (
            <article
              key={card.key}
              {...enter(i + 1)}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-[22px] border border-[#141414]/[0.10] bg-white/85 text-[#141414] backdrop-blur-xl sm:rounded-[26px]",
                "shadow-[0_20px_50px_-30px_rgba(20,20,20,0.12)] transition-[border-color,background-color,box-shadow] duration-300 hover:border-orange-500/40 hover:bg-white hover:shadow-[0_24px_56px_-28px_rgba(234,88,12,0.18)]",
                card.wide
                  ? "sm:col-span-2 lg:col-span-3"
                  : card.key === "action"
                    ? "sm:col-span-2 lg:col-span-2"
                    : "lg:col-span-2",
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
              />
              <div
                className={cn(
                  "relative w-full overflow-hidden",
                  card.wide ? "h-[192px] sm:h-[214px]" : "h-[180px] sm:h-[204px]",
                )}
              >
                {card.art}
              </div>
              <div className="relative px-5 pb-5 pt-1 sm:px-6 sm:pb-6">
                <h3
                  className="text-base font-semibold leading-snug tracking-[-0.02em] text-[#141414] sm:text-[17px]"
                  style={{ fontFamily }}
                >
                  {copy[card.key].title}
                </h3>
                <p className="mt-1.5 text-pretty text-[13px] leading-relaxed text-[#5C5A55] sm:text-sm">
                  {copy[card.key].description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

export default BentoFeatures;
