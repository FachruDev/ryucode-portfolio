import { ViewTransition } from "react";
import { Cover } from "@/components/covers/Cover";
import { Desk } from "@/components/journal/Desk";
import { NoteCards } from "@/components/journal/NoteCards";
import { PageTint } from "@/components/journal/PageTint";
import { TintLink } from "@/components/journal/TintLink";
import { PageTransition } from "@/components/site/PageTransition";
import { NEUTRAL_TINT } from "@/lib/color";
import { getPublishedNotes } from "@/lib/journal/notes";
import { getPublishedEntries } from "@/lib/journal/queries";
import { KINDS, formatDate } from "@/lib/journal/types";
import { getSiteSettings } from "@/lib/site/queries";
import styles from "./home.module.css";

export default async function HomePage() {
  const [entries, settings, notes] = await Promise.all([getPublishedEntries(), getSiteSettings(), getPublishedNotes()]);
  const recentNotes = notes.slice(0, 3);
  const deskItems = entries.filter((entry) => entry.desk !== null).sort((a, b) => a.desk! - b.desk!);
  const onDesk = new Set(deskItems.map((entry) => entry.slug));
  const latest = entries.slice(0, 3);

  return (
    <PageTransition>
      <div>
        <PageTint color={NEUTRAL_TINT} />

        <section className={`wrap rise ${styles.hero}`}>
          <h1 className={styles.title}>
            Meja kerja <span className={styles.name}>{settings.name}.</span>
          </h1>
          <p className="mono muted">
            <span className={styles.hintPointer}>Arahkan kursor ke benda mana pun. Warna halaman akan ikut.</span>
            <span className={styles.hintTouch}>Gulir pelan. Warna halaman ikut benda di tengah layar.</span>
          </p>
        </section>

        <section className="wrap" aria-label="Meja: karya, bacaan, dan catatan pilihan">
          {deskItems.length > 0 ? (
            <Desk items={deskItems} />
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Mejanya masih kosong.</p>
              <TintLink href="/jurnal" tint={NEUTRAL_TINT} className="go" transitionTypes={["nav-lateral"]}>
                Lihat rak jurnal
              </TintLink>
            </div>
          )}
        </section>

        {latest.length > 0 && (
          <section className={`wrap ${styles.latest}`} aria-labelledby="baru-ditulis">
            <div className={styles.latestHead}>
              <h2 id="baru-ditulis" className={styles.h2}>
                Baru ditulis
              </h2>
              <TintLink href="/jurnal" tint={NEUTRAL_TINT} className="navlink" transitionTypes={["nav-lateral"]}>
                Ke rak jurnal
              </TintLink>
            </div>
            <ul className={styles.strip}>
              {latest.map((entry) => {
                const cover = (
                  <Cover color={entry.color} pattern={entry.cover} image={entry.coverImage} className={styles.stripCover}>
                    <span className="cover-chip mono">{KINDS[entry.kind]}</span>
                  </Cover>
                );
                return (
                  <li key={entry.slug}>
                    <TintLink href={`/jurnal/${entry.slug}`} tint={entry.color} transitionTypes={["nav-forward"]} className={styles.card}>
                      {/* A cover already named on the desk cannot carry the same name twice. */}
                      {onDesk.has(entry.slug) ? (
                        cover
                      ) : (
                        <ViewTransition name={`cover-${entry.slug}`} share="morph" default="none">
                          {cover}
                        </ViewTransition>
                      )}
                      <span className={`mono muted ${styles.cardDate}`}>{formatDate(entry.date)}</span>
                      <span className={styles.cardTitle}>{entry.title}</span>
                    </TintLink>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {recentNotes.length > 0 && (
          <section className={`wrap ${styles.latest}`} aria-labelledby="dari-papan">
            <div className={styles.latestHead}>
              <h2 id="dari-papan" className={styles.h2}>
                Dari papan
              </h2>
              <TintLink href="/jurnal#papan-coretan" tint={NEUTRAL_TINT} className="navlink" transitionTypes={["nav-lateral"]}>
                Semua coretan
              </TintLink>
            </div>
            <NoteCards notes={recentNotes} fill />
          </section>
        )}
      </div>
    </PageTransition>
  );
}
