import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { Cover } from "@/components/covers/Cover";
import { PointerTilt } from "@/components/covers/PointerTilt";
import { Markdown } from "@/components/journal/Markdown";
import { PageTint } from "@/components/journal/PageTint";
import { TintLink } from "@/components/journal/TintLink";
import { PageTransition } from "@/components/site/PageTransition";
import { inkOn } from "@/lib/color";
import { KINDS, formatDate, type Entry, type EntryWithBody } from "@/lib/journal/types";
import { cx } from "@/lib/tint";
import prose from "./Prose.module.css";
import styles from "./Entry.module.css";

type Props = {
  entry: EntryWithBody;
  older?: Entry | null;
  newer?: Entry | null;
  /** Where the link above the title goes. The CMS preview points it back to the editor. */
  back?: { href: string; label: string };
};

/** One journal entry as readers see it. Shared by the public page and the CMS preview. */
export function EntryView({ entry, older = null, newer = null, back }: Props) {
  const ink = inkOn(entry.color);
  const next = older ?? newer;

  return (
    <PageTransition>
      <div>
        <PageTint color={entry.color} />
        <div className={styles.progress} style={{ color: entry.color }} aria-hidden="true" />

        <section className={styles.hero} style={{ backgroundColor: entry.color, color: ink, "--ink": ink } as CSSProperties}>
          <div className={cx("wrap", styles.heroInner)}>
            <div className={styles.heroText}>
              <p className="mono">
                {back ? (
                  <Link href={back.href} className="navlink">
                    {back.label}
                  </Link>
                ) : (
                  <Link href="/jurnal" transitionTypes={["nav-back"]} className="navlink">
                    Kembali ke rak
                  </Link>
                )}
                <span aria-hidden="true"> · </span>
                {KINDS[entry.kind]} · {formatDate(entry.date)}
              </p>
              <h1 className={cx(styles.title, entry.kind === "kutipan" && cx("serif", styles.quoteTitle))}>{entry.title}</h1>
              {entry.source && <p className={styles.source}>{entry.source}</p>}
            </div>
            <PointerTilt className={styles.heroCoverWrap}>
              <ViewTransition name={`cover-${entry.slug}`} share="morph" default="none">
                <Cover color={entry.color} pattern={entry.cover} image={entry.coverImage} photo="fill" className={styles.heroCover} eager />
              </ViewTransition>
            </PointerTilt>
          </div>
        </section>

        <article className={cx("wrap", styles.article)}>
          {entry.excerpt && entry.kind !== "kutipan" && <p className={styles.lead}>{entry.excerpt}</p>}
          <div className={cx(styles.prose, prose.prose)}>
            <Markdown source={entry.body} />
          </div>

          {entry.project && (
            <dl className={styles.facts}>
              <dt className="mono muted">Proyek</dt>
              <dd>{entry.project.name}</dd>
              <dt className="mono muted">Tahun</dt>
              <dd>{entry.project.year}</dd>
              <dt className="mono muted">Peran</dt>
              <dd>{entry.project.role}</dd>
              <dt className="mono muted">Teknologi</dt>
              <dd>{entry.project.stack}</dd>
              {isHttps(entry.project.url) && (
                <>
                  <dt className="mono muted">Demo</dt>
                  <dd>
                    <ProjectLink href={entry.project.url} />
                  </dd>
                </>
              )}
              {isHttps(entry.project.repo) && (
                <>
                  <dt className="mono muted">Kode</dt>
                  <dd>
                    <ProjectLink href={entry.project.repo} />
                  </dd>
                </>
              )}
            </dl>
          )}
        </article>

        {next && (
          <nav className={cx("wrap", styles.next)} aria-label="Catatan lain">
            <TintLink href={`/jurnal/${next.slug}`} tint={next.color} transitionTypes={["nav-forward"]} className={styles.nextLink}>
              <span>
                <span className="mono muted">
                  {older ? "Sebelumnya di rak" : "Lebih baru di rak"} · {KINDS[next.kind]}
                </span>
                <span className={styles.nextTitle}>{next.title}</span>
              </span>
              <Cover color={next.color} pattern={next.cover} image={next.coverImage} className={styles.nextCover} />
            </TintLink>
          </nav>
        )}
      </div>
    </PageTransition>
  );
}

// Checked again at render: a row written outside the CMS form never turns into a javascript: link.
function isHttps(href: string | undefined): href is string {
  return Boolean(href?.startsWith("https://"));
}

/** Shows the address itself (without https://) so readers know where the link goes before they click. */
function ProjectLink({ href }: { href: string }) {
  return (
    <a href={href} className={styles.factLink} rel="noopener">
      {href.replace(/^https:\/\//, "").replace(/\/$/, "")}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

export function EntryFallback() {
  return (
    <section className={styles.hero} aria-busy="true" aria-label="Memuat catatan">
      <div className={cx("wrap", styles.heroInner, styles.heroPending)} />
    </section>
  );
}
