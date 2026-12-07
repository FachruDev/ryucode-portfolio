import { z } from "zod";
import { COVERS, KINDS, NOTE_MAX, STATUSES } from "./types";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);

export const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus berupa kode hex, contoh #C7D36F.")
  .transform((value) => value.toUpperCase());

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug wajib diisi.")
  .max(80, "Slug maksimal 80 karakter.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung.");

/** A project link shown to readers: https only, so no javascript: or plain-http targets. */
const projectLink = z
  .string()
  .trim()
  .max(300, "Tautan maksimal 300 karakter.")
  .refine((value) => value === "" || /^https:\/\/[^\s]+$/.test(value), "Tautan harus diawali https://")
  .transform((value) => value || null);

/** Only images we uploaded ourselves (or none). Keeps arbitrary hosts out of <img src>. */
export function storageUrlSchema(publicBase: string) {
  return z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || value.startsWith(`${publicBase}/`), "Gambar harus diunggah lewat CMS.")
    .transform((value) => value || null);
}

export function entryFormSchema(publicBase: string) {
  return z.object({
    title: z.string().trim().min(1, "Judul wajib diisi.").max(200, "Judul maksimal 200 karakter."),
    slug: slugSchema,
    kind: z.enum(Object.keys(KINDS) as [keyof typeof KINDS, ...(keyof typeof KINDS)[]]),
    status: z.enum(Object.keys(STATUSES) as [keyof typeof STATUSES, ...(keyof typeof STATUSES)[]]),
    date: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Tanggal harus berformat YYYY-MM-DD.")
      .transform((value) => value || null),
    color: hexColor,
    cover: z.enum(COVERS),
    coverImage: storageUrlSchema(publicBase),
    excerpt: z.string().trim().max(400, "Ringkasan maksimal 400 karakter."),
    body: z.string().max(100_000, "Isi catatan terlalu panjang."),
    desk: z
      .string()
      .trim()
      .refine((value) => value === "" || /^[1-8]$/.test(value), "Posisi meja 1 sampai 8.")
      .transform((value) => (value ? Number(value) : null)),
    source: optionalText(200),
    projectName: optionalText(120),
    projectYear: optionalText(20),
    projectRole: optionalText(120),
    projectStack: optionalText(200),
    projectUrl: projectLink,
    projectRepo: projectLink,
  });
}

export type EntryFormInput = z.infer<ReturnType<typeof entryFormSchema>>;

const linkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  href: z
    .string()
    .trim()
    .max(300)
    .refine((value) => /^(https:\/\/|mailto:)/.test(value), "Tautan harus diawali https:// atau mailto:"),
});

const influenceSchema = z.object({
  kind: z.string().trim().min(1).max(30),
  title: z.string().trim().min(1).max(120),
  color: hexColor,
  cover: z.enum(COVERS),
  slug: z
    .union([z.literal(""), slugSchema])
    .optional()
    .transform((value) => value || undefined),
});

export function settingsFormSchema(publicBase: string) {
  return z.object({
    name: z.string().trim().min(1, "Nama wajib diisi.").max(80),
    role: z.string().trim().max(80),
    city: z.string().trim().max(80),
    focus: z.string().trim().max(160),
    intro: z.string().trim().max(400),
    email: z
      .string()
      .trim()
      .max(160)
      .refine((value) => value === "" || z.email().safeParse(value).success, "Email tidak valid."),
    portraitColor: hexColor,
    portraitImage: storageUrlSchema(publicBase),
    links: z.array(linkSchema).max(8),
    influences: z.array(influenceSchema).max(10),
  });
}

export type SettingsFormInput = z.infer<ReturnType<typeof settingsFormSchema>>;

export const noteFormSchema = z.object({
  body: z.string().trim().min(1, "Tulis sesuatu dulu.").max(NOTE_MAX, `Coretan maksimal ${NOTE_MAX} karakter. Yang lebih panjang lebih cocok jadi catatan di rak.`),
  source: optionalText(120),
  color: hexColor,
  status: z.enum(Object.keys(STATUSES) as [keyof typeof STATUSES, ...(keyof typeof STATUSES)[]]),
});
