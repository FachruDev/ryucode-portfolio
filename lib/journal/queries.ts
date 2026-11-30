import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db/client";
import { entries } from "@/lib/db/schema";
import type { Entry, EntryWithBody } from "./types";

export const ENTRIES_TAG = "entries";
export const entryTag = (slug: string) => `entry:${slug}`;

const publicColumns = {
  slug: entries.slug,
  title: entries.title,
  kind: entries.kind,
  date: entries.date,
  color: entries.color,
  cover: entries.cover,
  coverImage: entries.coverImage,
  excerpt: entries.excerpt,
  desk: entries.desk,
  source: entries.source,
  project: entries.project,
};

// Newest first; undated entries last, then by title for a stable order.
const publicOrder = [sql`${entries.date} desc nulls last`, asc(entries.title)];

/** Published entries only. Cached until the CMS saves something. */
export async function getPublishedEntries(): Promise<Entry[]> {
  "use cache";
  cacheLife("max");
  cacheTag(ENTRIES_TAG);

  return db
    .select(publicColumns)
    .from(entries)
    .where(eq(entries.status, "terbit"))
    .orderBy(...publicOrder);
}

export async function getPublishedEntry(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(ENTRIES_TAG, entryTag(slug));

  const list = await getPublishedEntries();
  const index = list.findIndex((entry) => entry.slug === slug);
  if (index === -1) return null;

  const [row] = await db
    .select({ body: entries.body })
    .from(entries)
    .where(and(eq(entries.slug, slug), eq(entries.status, "terbit")))
    .limit(1);
  if (!row) return null;

  const entry: EntryWithBody = { ...list[index], body: row.body };
  return { entry, newer: list[index - 1] ?? null, older: list[index + 1] ?? null };
}

/* CMS reads: never cached, always behind requireAdmin(). */

export async function listAllEntriesForAdmin() {
  return db
    .select({ ...publicColumns, id: entries.id, status: entries.status, updatedAt: entries.updatedAt })
    .from(entries)
    .orderBy(desc(entries.updatedAt));
}

export async function getEntryForAdmin(id: string) {
  const [row] = await db.select().from(entries).where(eq(entries.id, id)).limit(1);
  return row ?? null;
}
