"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { entries } from "@/lib/db/schema";
import { ENTRIES_TAG, entryTag } from "@/lib/journal/queries";
import { entryFormSchema } from "@/lib/journal/validation";
import { publicBaseUrl } from "@/lib/storage/s3";
import { fieldErrors, type FormState } from "./form-state";

const FIELDS = [
  "title", "slug", "kind", "status", "date", "color", "cover", "coverImage", "excerpt", "body",
  "desk", "source", "projectName", "projectYear", "projectRole", "projectStack", "projectUrl", "projectRepo",
] as const;

function readForm(formData: FormData) {
  return Object.fromEntries(FIELDS.map((key) => [key, String(formData.get(key) ?? "")]));
}

export async function saveEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const parsed = entryFormSchema(publicBaseUrl()).safeParse(readForm(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa lagi isian yang ditandai.", errors: fieldErrors(parsed.error.issues) };
  }
  const input = parsed.data;

  const clash = await db
    .select({ id: entries.id })
    .from(entries)
    .where(id ? and(eq(entries.slug, input.slug), ne(entries.id, id)) : eq(entries.slug, input.slug))
    .limit(1);
  if (clash.length) return { ok: false, message: "Slug ini sudah dipakai catatan lain.", errors: { slug: "Slug sudah dipakai." } };

  const previous = id ? await db.select({ slug: entries.slug }).from(entries).where(eq(entries.id, id)).limit(1) : [];
  if (id && !previous.length) return { ok: false, message: "Catatan ini sudah tidak ada." };

  const hasProject =
    input.kind === "dikerjakan" &&
    (input.projectName || input.projectYear || input.projectRole || input.projectStack || input.projectUrl || input.projectRepo);
  const values = {
    slug: input.slug,
    title: input.title,
    kind: input.kind,
    status: input.status,
    date: input.date,
    color: input.color,
    cover: input.cover,
    coverImage: input.coverImage,
    excerpt: input.excerpt,
    body: input.body,
    desk: input.desk,
    source: input.source,
    project: hasProject
      ? {
          name: input.projectName ?? "",
          year: input.projectYear ?? "",
          role: input.projectRole ?? "",
          stack: input.projectStack ?? "",
          ...(input.projectUrl ? { url: input.projectUrl } : {}),
          ...(input.projectRepo ? { repo: input.projectRepo } : {}),
        }
      : null,
    updatedAt: new Date(),
  };

  const savedId = id || crypto.randomUUID();
  // A desk slot holds one object: whatever stood there moves off the desk.
  const freeSlot = input.desk
    ? [db.update(entries).set({ desk: null }).where(and(eq(entries.desk, input.desk), ne(entries.id, savedId)))]
    : [];
  const write = id
    ? db.update(entries).set(values).where(eq(entries.id, id))
    : db.insert(entries).values({ id: savedId, ...values });
  await db.batch([...freeSlot, write] as unknown as Parameters<typeof db.batch>[0]);

  updateTag(ENTRIES_TAG);
  updateTag(entryTag(input.slug));
  if (previous[0] && previous[0].slug !== input.slug) updateTag(entryTag(previous[0].slug));

  if (!id) redirect(`/admin/catatan/${savedId}?disimpan=1`);
  return { ok: true, message: input.status === "terbit" ? "Tersimpan dan terbit." : "Tersimpan sebagai draf." };
}

export async function deleteEntry(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const [row] = await db.delete(entries).where(eq(entries.id, id)).returning({ slug: entries.slug });
  if (row) {
    updateTag(ENTRIES_TAG);
    updateTag(entryTag(row.slug));
  }
  redirect("/admin?dihapus=1");
}
