// Types and helpers shared by server pages and client components. No file system access here.
export const KINDS = {
  dikerjakan: "Dikerjakan",
  dibaca: "Dibaca",
  kutipan: "Kutipan",
  pendapat: "Pendapat",
} as const;

export const COVERS = ["matahari", "lengkung", "garis", "terbit", "titik", "blok", "cincin"] as const;

export type Kind = keyof typeof KINDS;
export type CoverPattern = (typeof COVERS)[number];

export type Entry = {
  slug: string;
  title: string;
  kind: Kind;
  /** ISO date, or null while the entry is still a draft example. */
  date: string | null;
  color: string;
  cover: CoverPattern;
  excerpt: string;
  /** Position on the home desk, 1 to 8. Entries without it stay off the desk. */
  desk: number | null;
  source: string | null;
  project: { name: string; year: string; role: string; stack: string } | null;
};

export function formatDate(date: string | null) {
  if (!date) return "[tanggal]";
  const [y, m, d] = date.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}
