import { readdir } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { isHexColor } from "./color";
import { COVERS, KINDS, type CoverPattern, type Entry, type Kind } from "./entry";

export { KINDS, formatDate, type Entry } from "./entry";

const CONTENT_DIR = path.join(process.cwd(), "content", "jurnal");

function fail(slug: string, message: string): never {
  throw new Error(`content/jurnal/${slug}.mdx: ${message}`);
}

function parseMeta(slug: string, meta: Record<string, unknown> | undefined): Entry {
  if (!meta) fail(slug, "missing `export const meta = { ... }`");
  const { title, kind, date, color, cover, excerpt, desk, source, project } = meta;

  if (typeof title !== "string" || !title) fail(slug, "meta.title must be a non-empty string");
  if (typeof kind !== "string" || !(kind in KINDS)) fail(slug, `meta.kind must be one of ${Object.keys(KINDS).join(", ")}`);
  if (date !== null && date !== undefined && (typeof date !== "string" || Number.isNaN(Date.parse(date)))) {
    fail(slug, "meta.date must be an ISO date like 2026-11-30, or null");
  }
  if (!isHexColor(color)) fail(slug, "meta.color must be a hex color like #C7D36F");
  if (typeof cover !== "string" || !COVERS.includes(cover as CoverPattern)) fail(slug, `meta.cover must be one of ${COVERS.join(", ")}`);
  if (desk !== undefined && desk !== null && (typeof desk !== "number" || desk < 1 || desk > 8)) fail(slug, "meta.desk must be a number from 1 to 8");

  return {
    slug,
    title,
    kind: kind as Kind,
    date: typeof date === "string" ? date : null,
    color,
    cover: cover as CoverPattern,
    excerpt: typeof excerpt === "string" ? excerpt : "",
    desk: typeof desk === "number" ? desk : null,
    source: typeof source === "string" && source ? source : null,
    project: project && typeof project === "object" ? (project as Entry["project"]) : null,
  };
}

/** All journal entries, newest first. Entries without a date sort last. */
export async function getEntries(): Promise<Entry[]> {
  "use cache";
  cacheLife("max");

  const files = (await readdir(CONTENT_DIR)).filter((file) => file.endsWith(".mdx"));
  const entries = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.mdx$/, "");
      const mod = await import(`@/content/jurnal/${slug}.mdx`);
      return parseMeta(slug, mod.meta);
    }),
  );

  return entries.sort((a, b) => {
    if (a.date === b.date) return a.slug.localeCompare(b.slug);
    if (!a.date) return 1;
    if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  });
}

export async function getEntry(slug: string) {
  const entries = await getEntries();
  const index = entries.findIndex((entry) => entry.slug === slug);
  if (index === -1) return null;
  return { entry: entries[index], newer: entries[index - 1] ?? null, older: entries[index + 1] ?? null };
}
