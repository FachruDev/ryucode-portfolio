import type { Influence, SiteLink } from "@/lib/db/schema";

export const WORDMARK = "ryucode";

export type SiteSettings = {
  name: string;
  role: string;
  city: string;
  focus: string;
  intro: string;
  email: string;
  portraitColor: string;
  portraitImage: string | null;
  links: SiteLink[];
  influences: Influence[];
};

/** Shown until the owner saves settings in the CMS. Brackets mark what still needs real content. */
export const DEFAULT_SETTINGS: SiteSettings = {
  name: "[Nama Anda]",
  role: "[Peran Anda]",
  city: "[Kota]",
  focus: "[Dua atau tiga bidang yang Anda tekuni]",
  intro: "Saya membuat [apa yang Anda buat], lalu menulis apa yang saya pelajari.",
  email: "",
  portraitColor: "#E4572E",
  portraitImage: null,
  links: [],
  influences: [
    { kind: "Buku", title: "[Judul buku]", color: "#2E86AB", cover: "lengkung" },
    { kind: "Proyek", title: "[Proyek pertama Anda]", color: "#3D5A40", cover: "garis" },
    { kind: "Buku", title: "[Judul buku kedua]", color: "#D98BA0", cover: "titik" },
    { kind: "Orang", title: "[Guru atau mentor]", color: "#F2C14E", cover: "matahari" },
    { kind: "Tempat", title: "[Kota atau ruang kerja]", color: "#7B5EA7", cover: "cincin" },
  ],
};
