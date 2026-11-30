"use client";

import { useRef } from "react";
import { deleteEntry } from "@/lib/cms/entry-actions";

export function DeleteEntryButton({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="cms-btn quiet" onClick={() => dialog.current?.showModal()}>
        Hapus catatan
      </button>
      <dialog ref={dialog} className="cms-card" aria-labelledby="hapus-judul" style={{ maxWidth: 420, color: "inherit", background: "var(--base)" }}>
        <form action={deleteEntry} className="cms-panel">
          <input type="hidden" name="id" value={id} />
          <h2 id="hapus-judul" style={{ margin: 0, fontSize: 22 }}>
            Hapus {/^[“"].*[”"]$/.test(title) ? title : `“${title}”`}?
          </h2>
          <p className="cms-hint">Catatan dan isinya hilang dari situs dan database. Gambar yang sudah diunggah tetap tersimpan.</p>
          <div className="cms-actions">
            <button type="submit" className="cms-btn primary">
              Ya, hapus
            </button>
            <button type="button" className="cms-btn quiet" onClick={() => dialog.current?.close()} autoFocus>
              Batal
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
