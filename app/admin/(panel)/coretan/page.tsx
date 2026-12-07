import type { Metadata } from "next";
import { NotesManager } from "@/components/admin/NotesManager";
import { requireAdmin } from "@/lib/auth/session";
import { listNotesForAdmin } from "@/lib/journal/notes";

export const metadata: Metadata = { title: "Coretan" };

export default async function NotesPage() {
  await requireAdmin();
  const notes = await listNotesForAdmin();

  return (
    <>
      <div className="cms-head">
        <div>
          <h1 className="cms-title">Coretan</h1>
          <p className="cms-hint">Tulisan pendek untuk papan di halaman Jurnal. Tanpa judul, tanpa sampul.</p>
        </div>
      </div>
      <NotesManager notes={notes} />
    </>
  );
}
