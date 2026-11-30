import type { Metadata } from "next";
import { PageTint } from "@/components/journal/PageTint";
import { Shelf } from "@/components/journal/Shelf";
import { PageTransition } from "@/components/site/PageTransition";
import { NEUTRAL_TINT } from "@/lib/color";
import { getPublishedEntries } from "@/lib/journal/queries";
import styles from "./jurnal.module.css";

export const metadata: Metadata = {
  title: "Jurnal",
  description: "Catatan setelah menyelesaikan sesuatu: proyek, buku, kutipan, dan pendapat.",
};

export default async function JournalPage() {
  const entries = await getPublishedEntries();

  return (
    <PageTransition>
      <div className="wrap">
        <PageTint color={entries[0]?.color ?? NEUTRAL_TINT} />
        <header className={`rise ${styles.head}`}>
          <h1 className={styles.title}>Rak.</h1>
          <p className="mono muted">
            {entries.length} catatan · <span className={styles.hintPointer}>arahkan kursor ke salah satu</span>
            <span className={styles.hintTouch}>geser, lalu ketuk salah satu</span>
          </p>
        </header>
        <Shelf entries={entries} />
      </div>
    </PageTransition>
  );
}
