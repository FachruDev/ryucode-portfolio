// Fill these in. Empty strings and empty lists are hidden on the site instead of showing dead links.
export const site = {
  wordmark: "ryucode",
  name: "[Nama Anda]",
  role: "[Peran Anda]",
  city: "[Kota]",
  focus: "[Dua atau tiga bidang yang Anda tekuni]",
  intro: "Saya membuat [apa yang Anda buat], lalu menulis apa yang saya pelajari.",
  email: "",
  links: [] as { label: string; href: string }[],
  portraitColor: "#E4572E",
  // Books, projects, people or places shown on the About page. Add `slug` to link one to a journal entry.
  influences: [
    { kind: "Buku", title: "[Judul buku]", color: "#2E86AB", cover: "lengkung" },
    { kind: "Proyek", title: "[Proyek pertama Anda]", color: "#3D5A40", cover: "garis" },
    { kind: "Buku", title: "[Judul buku kedua]", color: "#D98BA0", cover: "titik" },
    { kind: "Orang", title: "[Guru atau mentor]", color: "#F2C14E", cover: "matahari" },
    { kind: "Tempat", title: "[Kota atau ruang kerja]", color: "#7B5EA7", cover: "cincin" },
  ] as { kind: string; title: string; color: string; cover: string; slug?: string }[],
};
