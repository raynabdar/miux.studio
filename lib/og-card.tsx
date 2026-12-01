import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { STATS } from "@/lib/data";

export const OG_ALT =
  "MIUX STUDIO — Websites for Brands & Digital Businesses | Design & Engineering Studio";
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

async function loadAssets() {
  const root = process.cwd();
  const [forcenFont, borschaBold, borschaMedium, logoBuffer] = await Promise.all(
    [
      readFile(path.join(root, "app/fonts/Forcen.ttf")),
      readFile(path.join(root, "app/fonts/borscha/Borscha-Bold.ttf")),
      readFile(path.join(root, "app/fonts/borscha/Borscha-Medium.ttf")),
      readFile(path.join(root, "public/logo.png")),
    ],
  );

  return {
    forcenFont,
    borschaBold,
    borschaMedium,
    logoDataUri: `data:image/png;base64,${logoBuffer.toString("base64")}`,
  };
}

export async function renderOgCard() {
  const { forcenFont, borschaBold, borschaMedium, logoDataUri } =
    await loadAssets();

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px 52px",
          backgroundColor: "#FFFBF5",
          backgroundImage:
            "radial-gradient(circle at 50% 108%, rgba(255, 94, 0, 0.88) 0%, rgba(251, 146, 60, 0.56) 34%, rgba(254, 215, 170, 0.34) 60%, rgba(255, 251, 245, 0) 82%), radial-gradient(circle at 50% -10%, rgba(255, 237, 213, 0.78) 0%, rgba(255, 251, 245, 0) 60%)",
          color: "#141414",
          fontFamily: "Borscha",
          overflow: "hidden",
        }}
      >
        {/* Subtle decorative pixel grid dots in top corners */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(rgba(249, 115, 22, 0.22) 2px, transparent 2px)",
            backgroundSize: "28px 28px",
            opacity: 0.45,
          }}
        />

        {/* Top Bar: Brand mark + Glass availability pill */}
        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "10px 20px 10px 14px",
              borderRadius: "9999px",
              background: "rgba(255, 255, 255, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow: "0 10px 30px -12px rgba(234, 88, 12, 0.25)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoDataUri}
              alt=""
              width={30}
              height={30}
              style={{
                width: "30px",
                height: "30px",
                objectFit: "contain",
              }}
            />
            <span
              style={{
                fontFamily: "Forcen",
                fontSize: "22px",
                fontWeight: 400,
                letterSpacing: "0.08em",
                color: "#141414",
              }}
            >
              MIUX STUDIO
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "9999px",
              background: "rgba(255, 255, 255, 0.78)",
              border: "1px solid rgba(255, 255, 255, 0.92)",
              boxShadow: "0 10px 28px -12px rgba(234, 88, 12, 0.22)",
              fontSize: "16px",
              fontWeight: 700,
              color: "#141414",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: "#EA580C",
              }}
            />
            <span>Trusted by {STATS.founders}+ startups</span>
            <div style={{ display: "flex", alignItems: "center", gap: "2px", marginLeft: "4px" }}>
              {[0, 1, 2, 3, 4].map((star) => (
                <svg
                  key={star}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="#EA580C"
                >
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
              ))}
            </div>
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "18px",
            marginTop: "-6px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              fontSize: "74px",
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
            }}
          >
            <span style={{ color: "#141414" }}>Websites for Brands</span>
            <span style={{ color: "#EA580C" }}>&amp; Digital Businesses</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px",
              fontSize: "21px",
              fontWeight: 500,
              color: "#4A4640",
            }}
          >
            {["Brand Identity", "Web Design", "Web Development", "UI/UX", "Campaigns"].map(
              (item, idx) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                  }}
                >
                  {idx > 0 && (
                    <div
                      style={{
                        width: "5px",
                        height: "5px",
                        borderRadius: "9999px",
                        backgroundColor: "#EA580C",
                      }}
                    />
                  )}
                  <span>{item}</span>
                </div>
              ),
            )}
          </div>
        </div>

        {/* Bottom Glass Stats Bar */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 32px",
            borderRadius: "24px",
            background: "rgba(255, 255, 255, 0.76)",
            border: "1px solid rgba(255, 255, 255, 0.92)",
            boxShadow: "0 18px 42px -18px rgba(124, 45, 18, 0.3)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "44px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#141414",
                  lineHeight: 1.1,
                }}
              >
                {STATS.founders}+
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#5C5A55",
                }}
              >
                Startups &amp; Founders
              </span>
            </div>

            <div
              style={{
                width: "1px",
                height: "36px",
                backgroundColor: "rgba(20, 20, 20, 0.12)",
              }}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#141414",
                  lineHeight: 1.1,
                }}
              >
                {STATS.projects}+
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#5C5A55",
                }}
              >
                Projects Delivered
              </span>
            </div>

            <div
              style={{
                width: "1px",
                height: "36px",
                backgroundColor: "rgba(20, 20, 20, 0.12)",
              }}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#141414",
                  lineHeight: 1.1,
                }}
              >
                {STATS.inHousePercent}%
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#5C5A55",
                }}
              >
                In-House Team
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              borderRadius: "9999px",
              backgroundColor: "#141414",
              color: "#FFFBF5",
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            <span>miux.studio</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FB923C"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17L17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        {
          name: "Forcen",
          data: forcenFont,
          weight: 400,
          style: "normal",
        },
        {
          name: "Borscha",
          data: borschaMedium,
          weight: 500,
          style: "normal",
        },
        {
          name: "Borscha",
          data: borschaBold,
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
