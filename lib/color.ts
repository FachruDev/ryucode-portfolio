export const INK_DARK = "#121212";
export const INK_LIGHT = "#F2F1EE";
export const NEUTRAL_TINT = "#8A8A85";

function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Text on a cover or spine is always one of the two inks, whichever reads better on that color.
export function inkOn(hex: string) {
  return contrast(hex, INK_DARK) >= contrast(hex, INK_LIGHT) ? INK_DARK : INK_LIGHT;
}

/** sRGB mix, the same math the browser uses for `color-mix(in srgb, ...)`. */
export function mixHex(color: string, other: string, amountOfColor: number) {
  const parse = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const a = parse(color);
  const b = parse(other);
  return `#${a.map((v, i) => Math.round(v * amountOfColor + b[i] * (1 - amountOfColor)).toString(16).padStart(2, "0")).join("")}`;
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}
