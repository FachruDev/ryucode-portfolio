import { mixHex } from "@/lib/color";
import type { CoverPattern } from "@/lib/journal/types";

// The cover patterns as static SVG for share images, drawn in their awake pose (sun up, door
// open, ring closed): a share card is a still frame, so it shows the cover at its best moment.
// Same geometry as components/covers/patterns.tsx, in one 100x100 box.

function art(pattern: CoverPattern, base: string, light: string, dark: string) {
  switch (pattern) {
    case "matahari": {
      const rays = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="7" x2="50" y2="13" transform="rotate(${i * 30} 50 34)"/>`).join("");
      return `<g stroke="${light}" stroke-width="2" stroke-linecap="round">${rays}</g><circle cx="50" cy="34" r="16" fill="${light}"/><rect x="-10" y="74" width="120" height="40" fill="${dark}"/>`;
    }
    case "lengkung":
      return `<path d="M16 112V55a34 34 0 0 1 68 0v57Z" fill="${light}"/><path d="M32 112V74a18 18 0 0 1 36 0v38Z" fill="${dark}"/><circle cx="50" cy="80" r="5" fill="${light}"/><path d="M32 112V76l6-6v42Z" fill="${base}"/>`;
    case "garis":
      return `<g fill="${dark}">${Array.from({ length: 12 }, (_, i) => `<rect x="${-20 + i * 12}" y="${i % 2 ? -4 : -20}" width="4" height="124"/>`).join("")}</g>`;
    case "terbit":
      return `<circle cx="50" cy="84" r="50" fill="none" stroke="${light}" stroke-width="1.5"/><circle cx="50" cy="84" r="40" fill="${dark}"/>`;
    case "titik":
      return `<g fill="${dark}">${Array.from({ length: 64 }, (_, i) => `<circle cx="${-6 + (i % 8) * 16}" cy="${-6 + Math.floor(i / 8) * 16}" r="4.4"/>`).join("")}</g>`;
    case "blok":
      return `<rect x="9" y="11" width="44" height="48" fill="${light}"/><rect x="45" y="45" width="44" height="44" fill="${dark}"/><rect x="66" y="16" width="16" height="16" fill="none" stroke="${light}" stroke-width="2"/>`;
    case "cincin":
      return `<circle cx="50" cy="50" r="26" fill="none" stroke="${light}" stroke-width="9"/><circle cx="50" cy="50" r="6" fill="${light}"/>`;
  }
}

/** A data URI for <img>, which is how next/og draws SVG reliably. The panel is a shade darker than the card so it reads as a cover. */
export function patternDataUri(pattern: CoverPattern, color: string) {
  const light = mixHex(color, "#ffffff", 0.45);
  const dark = mixHex(color, "#000000", 0.6);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${mixHex(color, "#000000", 0.9)}"/>${art(pattern, color, light, dark) ?? ""}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
