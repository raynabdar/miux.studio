"use client";

export interface ParallaxHeroBgProps {
  className?: string;
}

/**
 * Static atmospheric hero background using `/hero/hero-sky.jpg` at 80% opacity,
 * blended with progressive white blur fog into the `#F6F5F0` page ground.
 */
export function ParallaxHeroBg({ className = "" }: ParallaxHeroBgProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`.trim()}
    >
      <div
        className="relative h-full w-full"
        style={{
          maskImage:
            "radial-gradient(128% 98% at 50% 2%, #000 0%, #000 66%, rgba(0,0,0,0.78) 78%, rgba(0,0,0,0.34) 89%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(128% 98% at 50% 2%, #000 0%, #000 66%, rgba(0,0,0,0.78) 78%, rgba(0,0,0,0.34) 89%, transparent 100%)",
        }}
      >
        {/* Uploaded hero image at 80% opacity */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero/hero-sky.jpg"
          alt=""
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-80"
        />

        {/* Soft white fog wash for crisp copy legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,255,255,0.72)_0%,rgba(246,245,240,0.48)_52%,rgba(246,245,240,0.18)_100%)]" />

        {/* Multi-layered progressive white blur fog */}
        <div
          className="absolute inset-x-0 bottom-0 h-52 sm:h-64"
          style={{
            background:
              "linear-gradient(to top, rgba(255,255,255,0.94) 0%, rgba(246,245,240,0.72) 28%, rgba(255,255,255,0.28) 58%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 transform-gpu sm:h-56"
          style={{
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28 transform-gpu sm:h-36"
          style={{
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.52) 50%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.52) 50%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-16 transform-gpu sm:h-24"
          style={{
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            maskImage:
              "linear-gradient(to top, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, #000 0%, rgba(0,0,0,0.55) 45%, transparent 100%)",
          }}
        />
      </div>

      {/* Final soft white-to-#F6F5F0 fog veil at the bottom edge */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F6F5F0] via-white/60 to-transparent sm:h-24" />
    </div>
  );
}

export default ParallaxHeroBg;
