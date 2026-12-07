"use server";

import { eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { notes } from "@/lib/db/schema";
import { NOTES_TAG } from "@/lib/journal/notes";
import { noteFormSchema } from "@/lib/journal/validation";
import { fieldErrors, type FormState } from "./form-state";

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const parsed = noteFormSchema.safeParse({
    body: String(formData.get("body") ?? ""),
    source: String(formData.get("source") ?? ""),
    color: String(formData.get("color") ?? ""),
    status: formData.get("draft") === "on" ? "draf" : "terbit",
  });
  if (!parsed.success) return { ok: false, message: "Periksa lagi isian yang ditandai.", errors: fieldErrors(parsed.error.issues) };
  const input = parsed.data;

  if (id) {
    const updated = await db
      .update(notes)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(notes.id, id))
      .returning({ id: notes.id });
    if (!updated.length) return { ok: false, message: "Coretan ini sudah tidak ada." };
  } else {
    await db.insert(notes).values({ id: crypto.randomUUID(), ...input });
  }

  updateTag(NOTES_TAG);
  refresh();
  if (input.status === "draf") return { ok: true, message: "Tersimpan sebagai draf." };
  return { ok: true, message: id ? "Perubahan tersimpan." : "Tertempel di papan." };
}

export async function deleteNote(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await db.delete(notes).where(eq(notes.id, id));
  updateTag(NOTES_TAG);
  refresh();
}
