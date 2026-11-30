"use client";

import Link from "next/link";
import { useEffect, useState, ViewTransition, type CSSProperties } from "react";
import { Cover } from "@/components/covers/Cover";
import { inkOn } from "@/lib/color";
import { KINDS, formatDate, type Entry, type Kind } from "@/lib/journal/types";
import { cx, previewTint } from "@/lib/tint";
import styles from "./Shelf.module.css";

const WIDTH: Record<Kind, [number, number]> = {
  dikerjakan: [88, 108],
  dibaca: [54, 70],
  kutipan: [44, 50],
  pendapat: [64, 78],
};

// Stable pseudo-random size per slug, so each object keeps its shape between visits.
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

function spineSize(entry: Entry) {
  const [min, max] = WIDTH[entry.kind];
  const r = hash(entry.slug);
  return { width: Math.round(min + (max - min) * r), height: Math.round(290 + 140 * hash(`${entry.slug}h`)) };
}

type Filter = Kind | "semua";

export function Shelf({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState<Filter>("semua");
  const [selected, setSelected] = useState<string | null>(entries[0]?.slug ?? null);

  const shown = filter === "semua" ? entries : entries.filter((entry) => entry.kind === filter);
  const current = shown.find((entry) => entry.slug === selected) ?? shown[0] ?? null;

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "semua", label: "Semua", count: entries.length },
    ...(Object.keys(KINDS) as Kind[]).map((kind) => ({
      id: kind,
      label: KINDS[kind],
      count: entries.filter((entry) => entry.kind === kind).length,
    })),
  ];

  // The selected object colors the page, including when the page is shown again after Back.
  const currentColor = current?.color ?? null;
  useEffect(() => {
    previewTint(currentColor);
  }, [currentColor]);

  function choose(entry: Entry) {
    setSelected(entry.slug);
  }

  function applyFilter(id: Filter) {
    setFilter(id);
    const first = id === "semua" ? entries[0] : entries.find((entry) => entry.kind === id);
    if (first) choose(first);
  }

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Rak masih kosong.</p>
        <p className="muted">Catatan pertama akan muncul di sini begitu ditulis.</p>
      </div>
    );
  }

  return (
    <div>
      <div role="group" aria-label="Saring menurut jenis" className={styles.filters}>
        {filters.map((item) => (
          <button key={item.id} type="button" className={cx(styles.chip, filter === item.id && styles.chipOn)} aria-pressed={filter === item.id} onClick={() => applyFilter(item.id)}>
            {item.label} <span className="mono">{item.count}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Belum ada catatan {KINDS[filter as Kind].toLowerCase()}.</p>
          <button type="button" className="go" onClick={() => applyFilter("semua")}>
            Lihat semua catatan
          </button>
        </div>
      ) : (
        <>
          <ul className={styles.shelf} aria-label="Catatan di rak">
            {shown.map((entry) => {
              const size = spineSize(entry);
              const on = current?.slug === entry.slug;
              return (
                <li key={entry.slug} className={styles.slot}>
                  <button
                    type="button"
                    className={cx(styles.spine, styles[entry.kind], on && styles.on)}
                    style={{ "--w": `${size.width}px`, "--h": `${size.height}px`, backgroundColor: entry.color, color: inkOn(entry.color) } as CSSProperties}
                    aria-pressed={on}
                    aria-label={`${KINDS[entry.kind]}: ${entry.title}`}
                    onClick={() => choose(entry)}
                    onMouseEnter={() => choose(entry)}
                  >
                    <span className={styles.spineTitle}>{entry.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={cx("mono muted", styles.legend)}>
            <span>Kotak: dikerjakan</span>
            <span>Buku: dibaca</span>
            <span>Kartu: kutipan</span>
            <span>Buku catatan: pendapat</span>
          </p>
        </>
      )}

      {current && shown.length > 0 && (
        <section className={styles.preview} aria-live="polite" aria-label="Catatan terpilih">
          <ViewTransition name={`cover-${current.slug}`} share="morph" default="none">
            <Cover color={current.color} pattern={current.cover} image={current.coverImage} active className={styles.previewCover}>
              <span className="cover-chip mono">{KINDS[current.kind]}</span>
            </Cover>
          </ViewTransition>
          <div className={styles.previewText}>
            <p className="mono muted">
              {KINDS[current.kind]} · {formatDate(current.date)}
            </p>
            <h2 className={cx(styles.previewTitle, current.kind === "kutipan" && "serif")}>{current.title}</h2>
            {current.excerpt && <p className={styles.excerpt}>{current.excerpt}</p>}
            <Link href={`/jurnal/${current.slug}`} transitionTypes={["nav-forward"]} className="go">
              Baca catatan
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
