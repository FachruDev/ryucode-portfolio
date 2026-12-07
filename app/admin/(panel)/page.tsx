import type { Metadata } from "next";
import Link from "next/link";
import { Cover } from "@/components/covers/Cover";
import { requireAdmin } from "@/lib/auth/session";
import { listAllEntriesForAdmin } from "@/lib/journal/queries";
import { KINDS, STATUSES, formatDate } from "@/lib/journal/types";

export const metadata: Metadata = { title: "Catatan" };

// CMS pages wait for the session check and read live data; they are allowed to block.
export const instant = false;

export default async function AdminEntriesPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const [list, params] = await Promise.all([listAllEntriesForAdmin(), searchParams]);
  const drafts = list.filter((entry) => entry.status === "draf").length;

  return (
    <>
      <div className="cms-head">
        <div>
          <h1 className="cms-title">Catatan</h1>
          <p className="cms-hint">
            {list.length} catatan · {drafts} draf
          </p>
        </div>
        <Link href="/admin/catatan/baru" className="cms-btn primary">
          Tulis catatan baru
        </Link>
      </div>

      {params.dihapus && (
        <p className="cms-status" data-ok="true" role="status">
          Catatan dihapus.
        </p>
      )}

      {list.length === 0 ? (
        <div className="cms-card">
          <p style={{ margin: "0 0 12px", fontWeight: 700 }}>Belum ada catatan.</p>
          <p className="cms-hint" style={{ marginBottom: 16 }}>
            Catatan pertama akan muncul di rak jurnal begitu diterbitkan.
          </p>
          <Link href="/admin/catatan/baru" className="cms-btn">
            Tulis catatan pertama
          </Link>
        </div>
      ) : (
        <ul className="cms-list">
          {list.map((entry) => (
            <li key={entry.id}>
              <Link href={`/admin/catatan/${entry.id}`} className="cms-item">
                <Cover color={entry.color} pattern={entry.cover} image={entry.coverImage} className="cms-thumb" />
                <span>
                  <span className="cms-item-title">{entry.title}</span>
                  <span className="cms-meta mono muted">
                    <span>{KINDS[entry.kind]}</span>
                    <span>{formatDate(entry.date)}</span>
                    {entry.desk && <span>Meja {entry.desk}</span>}
                    <span>/jurnal/{entry.slug}</span>
                  </span>
                </span>
                <span className="cms-pill" data-status={entry.status}>
                  {STATUSES[entry.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
