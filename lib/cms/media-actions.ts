"use server";

import { imageSize } from "image-size";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { media } from "@/lib/db/schema";
import { putPublicObject } from "@/lib/storage/s3";

const MAX_BYTES = 5 * 1024 * 1024;
// Type is decided from the file's own bytes, not from the name or the browser's claim. SVG is excluded:
// it can carry scripts and would be served from a public bucket.
const TYPES: Record<string, { ext: string; mime: string }> = {
  png: { ext: "png", mime: "image/png" },
  jpg: { ext: "jpg", mime: "image/jpeg" },
  webp: { ext: "webp", mime: "image/webp" },
  gif: { ext: "gif", mime: "image/gif" },
  avif: { ext: "avif", mime: "image/avif" },
};

export type UploadResult =
  | { ok: true; url: string; width: number; height: number; markdownUrl: string }
  | { ok: false; message: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  const alt = String(formData.get("alt") ?? "").trim().slice(0, 200);
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Pilih gambar dulu." };
  if (file.size > MAX_BYTES) return { ok: false, message: "Gambar maksimal 5 MB." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  let size: ReturnType<typeof imageSize>;
  try {
    size = imageSize(bytes);
  } catch {
    return { ok: false, message: "File ini bukan gambar yang didukung." };
  }
  const type = size.type ? TYPES[size.type] : undefined;
  if (!type || !size.width || !size.height) return { ok: false, message: "Gunakan PNG, JPG, WebP, GIF, atau AVIF." };

  const id = crypto.randomUUID();
  const key = `jurnal/${new Date().getFullYear()}/${id}.${type.ext}`;
  let url: string;
  try {
    url = await putPublicObject(key, bytes, type.mime);
  } catch (error) {
    console.error("Image upload failed", error);
    return { ok: false, message: "Unggahan gagal. Coba lagi sebentar lagi." };
  }

  await db.insert(media).values({ id, key, url, alt, contentType: type.mime, size: file.size, width: size.width, height: size.height });
  return { ok: true, url, width: size.width, height: size.height, markdownUrl: `${url}#${size.width}x${size.height}` };
}
