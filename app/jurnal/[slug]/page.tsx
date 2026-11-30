import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { Cover } from "@/components/Cover";
import { PageTint } from "@/components/PageTint";
import { PageTransition } from "@/components/PageTransition";
import { TintLink } from "@/components/TintLink";
import { inkOn } from "@/lib/color";
import { KINDS, formatDate, getEntries, getEntry } from "@/lib/content";
import { cx } from "@/lib/tint";
import styles from "./entry.module.css";

export async function generateStaticParams() {
  const entries = await getEntries();
  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps<"/jurnal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getEntry(slug);
  if (!data) return {};
  return { title: data.entry.title, description: data.entry.excerpt || undefined };
}

export default async function EntryPage({ params }: PageProps<"/jurnal/[slug]">) {
  const { slug } = await params;
  const data = await getEntry(slug);
  if (!data) notFound();

  const { entry, older, newer } = data;
  const { default: Body } = await import(`@/content/jurnal/${slug}.mdx`);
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
                <Link href="/jurnal" transitionTypes={["nav-back"]} className="navlink">
                  Kembali ke rak
                </Link>
                <span aria-hidden="true"> · </span>
                {KINDS[entry.kind]} · {formatDate(entry.date)}
              </p>
              <h1 className={cx(styles.title, entry.kind === "kutipan" && cx("serif", styles.quoteTitle))}>{entry.title}</h1>
              {entry.source && <p className={styles.source}>{entry.source}</p>}
            </div>
            <ViewTransition name={`cover-${entry.slug}`} share="morph" default="none">
              <Cover color={entry.color} pattern={entry.cover} className={styles.heroCover} />
            </ViewTransition>
          </div>
        </section>

        <article className={cx("wrap", styles.article)}>
          {entry.excerpt && entry.kind !== "kutipan" && <p className={styles.lead}>{entry.excerpt}</p>}
          <div className={styles.prose}>
            <Body />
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
              <Cover color={next.color} pattern={next.cover} className={styles.nextCover} />
            </TintLink>
          </nav>
        )}
      </div>
    </PageTransition>
  );
}
