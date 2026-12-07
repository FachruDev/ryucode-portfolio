// Shared by server pages, client components and the CMS. No database or file system access here.
export const KINDS = {
  dikerjakan: "Dikerjakan",
  dibaca: "Dibaca",
  kutipan: "Kutipan",
  pendapat: "Pendapat",
} as const;

export const COVERS = ["matahari", "lengkung", "garis", "terbit", "titik", "blok", "cincin"] as const;

export const STATUSES = { draf: "Draf", terbit: "Terbit" } as const;

export const DESK_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type Kind = keyof typeof KINDS;
export type CoverPattern = (typeof COVERS)[number];
export type Status = keyof typeof STATUSES;
/** `url` is the live site or demo, `repo` the source code. Both optional; older rows have neither. */
export type ProjectFacts = { name: string; year: string; role: string; stack: string; url?: string; repo?: string };

/** What the public site needs to show an entry. */
export type Entry = {
  slug: string;
  title: string;
  kind: Kind;
  /** ISO date (YYYY-MM-DD), or null while undated. */
  date: string | null;
  color: string;
  cover: CoverPattern;
  coverImage: string | null;
  excerpt: string;
  /** Position on the home desk, 1 to 8. Entries without it stay off the desk. */
  desk: number | null;
  source: string | null;
  project: ProjectFacts | null;
};

export type EntryWithBody = Entry & { body: string };

export const NOTE_MAX = 800;

/** A coretan on the board: a short note or quote, newest first, no page of its own. */
export type Note = {
  id: string;
  body: string;
  /** Who said it, when the note is a quote. */
  source: string | null;
  color: string;
  /** ISO timestamp. */
  createdAt: string;
};

export function formatDate(date: string | null) {
  if (!date) return "[tanggal]";
  const [y, m, d] = date.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}
