"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { siteSettings } from "@/lib/db/schema";
import { settingsFormSchema } from "@/lib/journal/validation";
import { SETTINGS_ID, SETTINGS_TAG } from "@/lib/site/queries";
import { publicBaseUrl } from "@/lib/storage/s3";
import { fieldErrors, type FormState } from "./form-state";

function parseList(value: FormDataEntryValue | null) {
  try {
    const parsed = JSON.parse(String(value ?? "[]"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const parsed = settingsFormSchema(publicBaseUrl()).safeParse({
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    city: String(formData.get("city") ?? ""),
    focus: String(formData.get("focus") ?? ""),
    intro: String(formData.get("intro") ?? ""),
    email: String(formData.get("email") ?? ""),
    portraitColor: String(formData.get("portraitColor") ?? ""),
    portraitImage: String(formData.get("portraitImage") ?? ""),
    links: parseList(formData.get("links")),
    influences: parseList(formData.get("influences")),
  });
  if (!parsed.success) {
    return { ok: false, message: "Periksa lagi isian yang ditandai.", errors: fieldErrors(parsed.error.issues) };
  }

  const values = { ...parsed.data, updatedAt: new Date() };
  await db
    .insert(siteSettings)
    .values({ id: SETTINGS_ID, ...values })
    .onConflictDoUpdate({ target: siteSettings.id, set: values });

  updateTag(SETTINGS_TAG);
  return { ok: true, message: "Pengaturan tersimpan." };
}
