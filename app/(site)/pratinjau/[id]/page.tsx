import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EntryFallback, EntryView } from "@/components/journal/EntryView";
import { requireAdmin } from "@/lib/auth/session";
import { getEntryForAdmin } from "@/lib/journal/queries";
import styles from "./preview.module.css";

export const metadata: Metadata = {
  title: "Pratinjau",
  robots: { index: false, follow: false },
};

// Admin-only and never cached, so there is no shell worth prerendering; the route may block.
export const instant = false;

// A draft as readers would see it, for the signed-in admin only. Reads the saved copy.
export default function PreviewPage({ params }: PageProps<"/pratinjau/[id]">) {
  return (
    <Suspense fallback={<EntryFallback />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const entry = await getEntryForAdmin(id);
  if (!entry) notFound();

  const editor = `/admin/catatan/${entry.id}`;
  const live = entry.status === "terbit";

  return (
    <>
      <EntryView entry={entry} back={{ href: editor, label: "Kembali ke editor" }} />
      <aside className={styles.bar} aria-label="Pratinjau">
        <p className="mono">
          <strong>Pratinjau</strong>
          <span aria-hidden="true"> · </span>
          {live ? "Sudah terbit." : "Draf, belum tampil di situs."} Yang tampil di sini versi tersimpan terakhir.
        </p>
        <Link href={editor} className={styles.back}>
          Sunting
        </Link>
      </aside>
      <div className={styles.spacer} aria-hidden="true" />
    </>
  );
}
