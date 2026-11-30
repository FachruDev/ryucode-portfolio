import type { Metadata } from "next";
import Link from "next/link";
import { EntryForm } from "@/components/admin/EntryForm";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Catatan baru" };

export default async function NewEntryPage() {
  await requireAdmin();

  return (
    <>
      <div className="cms-head">
        <div>
          <Link href="/admin" className="cms-hint">
            Kembali ke daftar
          </Link>
          <h1 className="cms-title">Catatan baru</h1>
        </div>
      </div>
      <EntryForm
        initial={{
          id: "",
          title: "",
          slug: "",
          kind: "dikerjakan",
          status: "draf",
          date: new Date().toISOString().slice(0, 10),
          color: "#C7D36F",
          cover: "terbit",
          coverImage: "",
          excerpt: "",
          body: "## Konteks\n\n\n\n## Yang terjadi\n\n\n\n## Yang saya pelajari\n\n\n\n## Berikutnya\n\n",
          desk: "",
          source: "",
          project: null,
        }}
      />
    </>
  );
}
