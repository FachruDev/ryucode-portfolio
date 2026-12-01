// The "Bunglon" design system as data. app/globals.css holds the same values as CSS
// variables; this file feeds the CMS presets and the /sistem-desain reference page.

export const themes = {
  dark: { base: "#0C0C0D", ink: "#F2F1EE", muted: "#A6A6A2", line: "rgba(242,241,238,.16)", mix: 0.22 },
  light: { base: "#F6F5F1", ink: "#121212", muted: "#55554F", line: "rgba(18,18,18,.16)", mix: 0.16 },
} as const;

/** The page background is the active content color mixed into the theme base at `mix`. */
export const tintRule = "background = color-mix(in srgb, <warna isi> <mix>, <base>)";

export const neutralTint = "#8A8A85";

/** Content colors already in use. Any hex works; these keep text above WCAG AA in both themes. */
export const contentColors = [
  { name: "Vermilion", hex: "#E4572E" },
  { name: "Biru laut", hex: "#2E86AB" },
  { name: "Saffron", hex: "#F2C14E" },
  { name: "Hutan", hex: "#3D5A40" },
  { name: "Ungu", hex: "#7B5EA7" },
  { name: "Limau", hex: "#C7D36F" },
  { name: "Merah muda", hex: "#D98BA0" },
  { name: "Sage", hex: "#A3B18A" },
  { name: "Batu", hex: "#4F6D7A" },
  { name: "Bata", hex: "#9C4A3B" },
] as const;

export const type = [
  { role: "Judul besar", family: "Bricolage Grotesque", spec: "800 · 0.82 to 0.92 · -0.055em", sample: "Rak." },
  { role: "Judul bagian", family: "Bricolage Grotesque", spec: "800 · 36 to 56px · -0.05em", sample: "Baru ditulis" },
  { role: "Isi", family: "Bricolage Grotesque", spec: "400 · 20px / 1.62", sample: "Tujuh kali mulai dari nol." },
  { role: "Kutipan", family: "Instrument Serif", spec: "italic · 34 to 64px / 1.02", sample: "“Kalimat yang disimpan.”" },
  { role: "Label", family: "Fragment Mono", spec: "12px · +0.02em", sample: "Dikerjakan · 30.11.2026" },
] as const;

export const motion = {
  ease: "cubic-bezier(.3, .7, .2, 1)",
  durations: [
    { name: "Latar ikut warna", ms: 600, note: "Seluruh halaman, saat hover, gulir, atau buka catatan" },
    { name: "Angkat dari meja", ms: 400, note: "Naik 8 px, benda lain meredup ke 42%" },
    { name: "Tarik dari rak", ms: 400, note: "Naik 28 px, tetangga condong 2.5°" },
    { name: "Sampul bangun", ms: 700, note: "Bagian SVG bergerak sesuai pola" },
    { name: "Sampul jadi halaman", ms: 550, note: "View transition bernama cover-<slug>" },
  ],
  reduced: "Tanpa angkat, tarik, condong, atau sampul bergerak. Latar berganti langsung.",
} as const;

export const radii = [
  { name: "Sampul", value: "8px" },
  { name: "Punggung buku", value: "4px 4px 0 0" },
  { name: "Tombol dan label", value: "999px" },
  { name: "Kontrol CMS", value: "8px" },
] as const;

export const coverMotions = {
  matahari: "Matahari naik, sinar berputar masuk, tanah turun",
  lengkung: "Pintu berayun terbuka, lampu di dalam menyala",
  garis: "Garis bergeser naik dan turun bergantian",
  terbit: "Bulatan naik, lingkar cahaya muncul",
  titik: "Titik membesar dari tengah, seperti riak",
  blok: "Dua blok menjauh, kotak garis muncul",
  cincin: "Cincin berputar dan menutup, titik tengah muncul",
} as const;
