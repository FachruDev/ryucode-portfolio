import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteEntryButton } from "@/components/admin/DeleteEntryButton";
import { EntryForm } from "@/components/admin/EntryForm";
import { requireAdmin } from "@/lib/auth/session";
import { publicBaseUrl } from "@/lib/storage/s3";
import { getEntryForAdmin } from "@/lib/journal/queries";

export const metadata: Metadata = { title: "Sunting catatan" };

// CMS pages wait for the session check and read live data; they are allowed to block.
export const instant = false;

export default async function EditEntryPage({ params, searchParams }: PageProps<"/admin/catatan/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const entry = await getEntryForAdmin(id);
  if (!entry) notFound();

  return (
    <>
      <div className="cms-head">
        <div>
          <Link href="/admin" className="cms-hint">
            Kembali ke daftar
          </Link>
          <h1 className="cms-title">Sunting catatan</h1>
        </div>
        <div className="cms-actions">
          {entry.status === "terbit" ? (
            <a className="cms-btn quiet" href={`/jurnal/${entry.slug}`} target="_blank" rel="noopener noreferrer">
              Lihat di situs
            </a>
          ) : (
            <a className="cms-btn quiet" href={`/pratinjau/${entry.id}`} target="_blank" rel="noopener noreferrer">
              Pratinjau
            </a>
          )}
          <DeleteEntryButton id={entry.id} title={entry.title} />
        </div>
      </div>
      {query.disimpan && (
        <p className="cms-status" data-ok="true" role="status" style={{ marginBottom: 20 }}>
          Catatan baru tersimpan.
        </p>
      )}
      <EntryForm
        imageBase={publicBaseUrl()}
        justCreated={Boolean(query.disimpan)}
        initial={{
          id: entry.id,
          title: entry.title,
          slug: entry.slug,
          kind: entry.kind,
          status: entry.status,
          date: entry.date ?? "",
          color: entry.color,
          cover: entry.cover,
          coverImage: entry.coverImage ?? "",
          excerpt: entry.excerpt,
          body: entry.body,
          desk: entry.desk ? String(entry.desk) : "",
          source: entry.source ?? "",
          project: entry.project ?? null,
        }}
      />
    </>
  );
}
