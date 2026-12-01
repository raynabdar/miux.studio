import { renderOgCard } from "@/lib/og-card";

export const alt =
  "MIUX STUDIO — Websites for Brands & Digital Businesses | Design & Engineering Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return renderOgCard();
}
