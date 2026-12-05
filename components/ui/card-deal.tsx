"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type DealCard = {
  /** The card's face. Rendered inside each dealt card cell. */
  content: ReactNode;
  /** What screen readers hear for this card. */
  label: string;
};

type Props = {
  cards: DealCard[];
  /** Grid columns on wider screens. Phones get one, full width, and scroll through it. */
  columns?: number;
  /** Card height as a share of its width. */
  aspect?: number;
  /** Corner radius of the cards, in pixels. */
  radius?: number;
  /** Height of the section, in screens. More is slower. */
  length?: number;
  /** Tint colour filling the card briefly in flight before draining to plain on landing. */
  tint?: string;
  /** Text colour on a card while filled with the tint. */
  tintInk?: string;
  /** Shading colour for curled paper depth. */
  shade?: string;
  /** How far the cards curl in flight, in degrees across the card. */
  curl?: number;
  /** Share of the screen kept free above and below the grid. */
  headroom?: number;
  footroom?: number;
  /** Layers inside the pinned screen, under the cards. */
  children?: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
};

const SEG = 12;
const HALF = SEG / 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Face({ card, interactive = false }: { card: DealCard; interactive?: boolean }) {
  return (
    <>
      <div className={`absolute inset-0 ${interactive ? "pointer-events-auto" : ""}`}>
        {card.content}
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          ["--deal-bg" as string]: "var(--tint)",
          ["--deal-ink" as string]: "var(--tint-ink)",
          ["--deal-mute" as string]:
            "color-mix(in srgb, var(--tint-ink) 78%, transparent)",
          maskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))",
          WebkitMaskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 150% - 40%), transparent calc(var(--fill) * 150%))",
        }}
      >
        {card.content}
      </div>
      <span
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--shade)", opacity: "var(--sh)" }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(270deg, var(--shade), transparent 45%)",
          opacity: "var(--edge-r)",
        }}
      />
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(90deg, var(--shade), transparent 45%)",
          opacity: "var(--edge-l)",
        }}
      />
    </>
  );
}

function Strip({ card, side, k }: { card: DealCard; side: 1 | -1; k: number }) {
  const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
  const b = 1 - a - 1 / SEG;
  const pct = (v: number) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
  const turn =
    side > 0
      ? `rotateY(calc(var(--r) * ${k === 0 ? 0.5 : 1}deg))`
      : `rotateY(calc(var(--l) * ${k === 0 ? -0.5 : -1}deg))`;
  return (
    <div
      className="absolute top-0 h-full [transform-style:preserve-3d]"
      style={{
        width: k === 0 ? `${100 / SEG}%` : "100%",
        ...(side > 0
          ? { left: k === 0 ? "50%" : "100%", transformOrigin: "0 50%" }
          : { right: k === 0 ? "50%" : "100%", transformOrigin: "100% 50%" }),
        transform: turn,
      }}
    >
      <div
        className="absolute top-0 h-full overflow-hidden"
        style={{
          left: `${(-a * SEG * 100).toFixed(3)}%`,
          width: `${SEG * 100}%`,
          borderRadius: "var(--radius)",
          clipPath: `inset(0 ${pct(b)} 0 ${pct(a)})`,
        }}
      >
        <Face card={card} />
      </div>
      {k + 1 < HALF && (
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          <Strip card={card} side={side} k={k + 1} />
        </div>
      )}
    </div>
  );
}

/**
 * One-way card dealing animation: cards fly in once on scroll and stay landed permanently
 * with zero backward rewind effect and full pointer interactivity on landed cards.
 */
export function CardDeal({
  cards,
  columns = 3,
  aspect = 0.78,
  radius = 16,
  length = 2.0,
  tint = "#f97316",
  tintInk = "#ffffff",
  shade = "#3b1704",
  curl = 90,
  headroom = 0.23,
  footroom = 0.06,
  children,
  className = "",
  id,
  ariaLabel,
}: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(false);
  const settings = useRef({
    columns,
    aspect,
    length,
    curl,
    headroom,
    footroom,
  });
  useEffect(() => {
    settings.current = { columns, aspect, length, curl, headroom, footroom };
  });

  useEffect(() => {
    const sec = section.current;
    const pane = panel.current;
    if (!sec || !pane) return;
    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-card]")];
    if (els.length === 0) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = els.length;
    let raf = 0;
    let then = performance.now();
    let P = reduced ? 1 : 0;
    let maxTarget = reduced ? 1 : 0;
    let didSettle = false;
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let grid: { x: number; y: number }[] = [];
    let overflow = 0;
    let side: number[] = [];

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const {
        columns: reqCols,
        aspect: asp,
        length: len,
        headroom: hr,
        footroom: fr,
      } = settings.current;
      const phone = W < 640;
      const tablet = W >= 640 && W < 1024;
      const cols = phone ? 1 : tablet ? Math.min(2, n) : Math.min(reqCols, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 16 : Math.min(28, Math.max(16, W * 0.018));
      const availW = Math.min(W * 0.92, 1240);
      const effectiveHeadroom = phone ? Math.max(hr, 0.24) : hr;
      const availH = H * (1 - effectiveHeadroom - fr);
      const w = phone
        ? Math.min(availW, 460)
        : Math.min(
            (availW - gap * (cols - 1)) / cols,
            (availH - gap * (rows - 1)) / rows / asp,
          );
      size = { w, h: w * asp };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top =
        H * effectiveHeadroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      side = els.map((_, i) =>
        cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1,
      );
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return {
          x: -totalW / 2 + c * (w + gap) + w / 2,
          y: top + r * (size.h + gap) + size.h / 2,
        };
      });
      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
      sec.style.height = `calc(${len} * 100svh + ${Math.round(overflow * 1.6)}px)`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const { curl: cur } = settings.current;

      const rect = sec.getBoundingClientRect();
      const rawTarget = reduced
        ? 1
        : clamp(-rect.top / Math.max(1, rect.height - H));

      // Strict one-way progress for the card dealing animation (never plays backward)
      if (rawTarget > maxTarget) maxTarget = rawTarget;
      if (maxTarget >= 0.96) maxTarget = 1;

      P = P + (maxTarget - P) * (1 - Math.exp(-dt * 7));
      if (maxTarget === 1 && 1 - P < 0.002) P = 1;
      pane.style.setProperty("--p", P.toFixed(4));

      const START = 0.02;
      const FLIGHT = n > 1 ? (0.76 - START) / (1 + (n - 1) * 0.3) : 0.74;
      const STEP = FLIGHT * 0.3;

      // On phones where the stack overflows vertically, allow scrolling up/down through landed cards naturally
      const panProgress = clamp(
        (rawTarget - (START + FLIGHT * 0.75)) /
          (0.95 - (START + FLIGHT * 0.75)),
      );
      const pan = overflow * smooth(panProgress);
      pane.style.setProperty("--pan", pan.toFixed(1));

      let landed = 0;
      els.forEach((el, i) => {
        const g = { x: grid[i].x, y: grid[i].y - pan };
        const s = side[i];
        const run = reduced || P >= 1 ? 9 : (P - START - i * STEP) / FLIGHT;
        const t = clamp(run);
        const e = 1 - (1 - t) ** 1.45;
        const u = 1 - e;
        const from = {
          x: g.x + s * W * 0.2,
          y: H / 2 + size.h * 0.75 + H * 0.08,
        };
        const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
        const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
        const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
        const z = Math.sin(Math.PI * t) * 140;
        const v = (1 - t) ** 1.5;
        const rx = 28 * v;
        const ry = -s * 62 * v ** 1.3;
        const rz = -s * 58 * v ** 1.2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        el.style.visibility = t <= 0 ? "hidden" : "visible";

        const bend = reduced || P >= 1 ? 0 : cur * (1 - t) ** 1.2;
        const inner = bend / HALF;
        const outer = (bend * 0.08) / HALF;
        const flat = bend < 0.25;
        const stripsEl = el.querySelector<HTMLElement>("[data-strips]");
        const flatEl = el.querySelector<HTMLElement>("[data-flat]");
        if (stripsEl) stripsEl.style.visibility = flat ? "hidden" : "";
        if (flatEl) flatEl.style.visibility = flat ? "" : "hidden";
        // Enable full hover & link click interactivity once landed flat
        el.style.pointerEvents = flat && t >= 0.99 ? "auto" : "none";

        el.style.setProperty("--r", (s < 0 ? inner : outer).toFixed(3));
        el.style.setProperty("--l", (s < 0 ? outer : inner).toFixed(3));
        const face =
          Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
        el.style.setProperty("--sh", (0.28 * (1 - face * face)).toFixed(3));
        const edge = Math.min(0.26, bend / 320).toFixed(3);
        el.style.setProperty("--edge-r", s < 0 ? edge : "0");
        el.style.setProperty("--edge-l", s < 0 ? "0" : edge);
        el.style.setProperty(
          "--fill",
          (reduced || P >= 1
            ? 0
            : smooth(clamp(t / 0.55)) *
              (1 - smooth(clamp((run - 0.95) / 0.4)))
          ).toFixed(3),
        );
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      pane.style.setProperty("--form", landed.toFixed(3));

      if (!didSettle && P >= 1) {
        didSettle = true;
        setSettled(true);
      }

      const moving = Math.abs(maxTarget - P) > 1e-4;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    let running = false;
    let visible = true;
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    io.observe(sec);
    addEventListener("scroll", wake, { passive: true });

    layout();
    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(pane);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", wake);
      ro.disconnect();
    };
  }, [cards.length]);

  return (
    <section
      ref={section}
      id={id}
      aria-label={ariaLabel}
      className={`relative ${className}`}
      style={{ height: `calc(${length} * 100svh)` }}
    >
      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden"
        style={
          {
            "--tint": tint,
            "--tint-ink": tintInk,
            "--shade": shade,
            "--radius": `${radius}px`,
            "--p": 0,
            "--form": 0,
            "--pan": 0,
          } as CSSProperties
        }
      >
        {children}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 [transform-style:preserve-3d]"
          aria-hidden="true"
        >
          {cards.map((card, i) => (
            <div
              key={i}
              data-card
              className="absolute top-0 left-0 will-change-transform [transform-style:preserve-3d]"
              style={{ visibility: "hidden" }}
            >
              {!settled && (
                <div
                  data-strips
                  className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]"
                >
                  <Strip card={card} side={1} k={0} />
                  <Strip card={card} side={-1} k={0} />
                </div>
              )}
              <div
                data-flat
                className="absolute inset-0 overflow-hidden"
                style={{
                  borderRadius: "var(--radius)",
                  visibility: settled ? "visible" : "hidden",
                }}
              >
                <Face card={card} interactive />
              </div>
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {cards.map((c, i) => (
            <li key={i}>{c.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CardDeal;
