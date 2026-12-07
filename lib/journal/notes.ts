import "server-only";
import { desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db/client";
import { notes } from "@/lib/db/schema";
import type { Note, Status } from "./types";

export const NOTES_TAG = "notes";
/** The board shows the newest ones; older notes stay in the CMS. */
const BOARD_SIZE = 60;

const columns = { id: notes.id, body: notes.body, source: notes.source, color: notes.color, createdAt: notes.createdAt };

/** Published notes for the board. Cached until the CMS saves or deletes one. */
export async function getPublishedNotes(): Promise<Note[]> {
  "use cache";
  cacheLife("max");
  cacheTag(NOTES_TAG);

  const rows = await db.select(columns).from(notes).where(eq(notes.status, "terbit")).orderBy(desc(notes.createdAt)).limit(BOARD_SIZE);
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/** Every note, drafts included, for the CMS. Never cached. */
export async function listNotesForAdmin(): Promise<(Note & { status: Status })[]> {
  const rows = await db
    .select({ ...columns, status: notes.status })
    .from(notes)
    .orderBy(desc(notes.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}
