import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition, type CSSProperties } from "react";
import { Cover } from "@/components/covers/Cover";
import { PointerTilt } from "@/components/covers/PointerTilt";
import { Markdown } from "@/components/journal/Markdown";
import { PageTint } from "@/components/journal/PageTint";
import { TintLink } from "@/components/journal/TintLink";
import { PageTransition } from "@/components/site/PageTransition";
import { inkOn } from "@/lib/color";
import { getPublishedEntries, getPublishedEntry } from "@/lib/journal/queries";
import { KINDS, formatDate } from "@/lib/journal/types";
import { baseOpenGraph, feedAlternate } from "@/lib/site/metadata";
import { cx } from "@/lib/tint";
import prose from "@/components/journal/Prose.module.css";
import styles from "./entry.module.css";

export async function generateStaticParams() {
  const entries = await getPublishedEntries();
  // Cache Components needs at least one param to prerender; unknown slugs still render on demand.
  return entries.length ? entries.map((entry) => ({ slug: entry.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/jurnal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedEntry(slug);
  if (!data) return {};
  const { entry } = data;
  const description = entry.excerpt || undefined;
  return {
    title: entry.title,
    description,
    alternates: { canonical: `/jurnal/${entry.slug}`, types: feedAlternate },
    // The share image comes from opengraph-image.tsx next to this page.
    openGraph: { ...baseOpenGraph, type: "article", title: entry.title, description, url: `/jurnal/${entry.slug}`, ...(entry.date ? { publishedTime: entry.date } : {}) },
  };
}

// The slug is request data, so the entry is read inside Suspense. Slugs from generateStaticParams
// are prerendered whole and never show the fallback; a slug added after the build streams in.
export default function EntryPage({ params }: PageProps<"/jurnal/[slug]">) {
  return (
    <Suspense fallback={<EntryFallback />}>
      <Entry params={params} />
    </Suspense>
  );
}

function EntryFallback() {
  return (
    <section className={styles.hero} aria-busy="true" aria-label="Memuat catatan">
      <div className={cx("wrap", styles.heroInner, styles.heroPending)} />
    </section>
  );
}

async function Entry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublishedEntry(slug);
  if (!data) notFound();

  const { entry, older, newer } = data;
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
