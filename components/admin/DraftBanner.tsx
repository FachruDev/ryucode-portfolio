"use client";

import type { LocalDraft } from "./hooks/useLocalDraft";

function when(ms: number) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
}

/** Offers back text that was typed here but never saved to the server. */
export function DraftBanner({ draft, onRestore, onDiscard }: { draft: LocalDraft; onRestore: () => void; onDiscard: () => void }) {
  return (
    <div className="cms-card cms-panel" role="status" style={{ marginBottom: 20 }}>
      <p style={{ margin: 0, fontWeight: 700 }}>Ada tulisan yang belum tersimpan dari {when(draft.savedAt)}.</p>
      <p className="cms-hint" style={{ margin: 0 }}>
        Tersimpan otomatis di browser ini saat Anda mengetik. Pulihkan untuk melanjutkannya, lalu simpan seperti biasa.
      </p>
      <div className="cms-actions">
        <button type="button" className="cms-btn primary" onClick={onRestore}>
          Pulihkan
        </button>
        <button type="button" className="cms-btn quiet" onClick={onDiscard}>
          Buang
        </button>
      </div>
    </div>
  );
}
