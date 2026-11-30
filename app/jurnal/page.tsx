import type { Metadata } from "next";
import { PageTint } from "@/components/PageTint";
import { PageTransition } from "@/components/PageTransition";
import { Shelf } from "@/components/Shelf";
import { NEUTRAL_TINT } from "@/lib/color";
import { getEntries } from "@/lib/content";
import styles from "./jurnal.module.css";

export const metadata: Metadata = {
  title: "Jurnal",
  description: "Catatan setelah menyelesaikan sesuatu: proyek, buku, kutipan, dan pendapat.",
};

export default async function JournalPage() {
  const entries = await getEntries();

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
