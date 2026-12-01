"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { Cover } from "@/components/covers/Cover";
import { inkOn, NEUTRAL_TINT } from "@/lib/color";
import { KINDS, formatDate, type Entry } from "@/lib/journal/types";
import { cx, previewTint } from "@/lib/tint";
import styles from "./Desk.module.css";

function kindLine(entry: Entry) {
  if (entry.project) return `${KINDS[entry.kind]} · ${entry.project.year}`;
  return entry.date ? `${KINDS[entry.kind]} · ${formatDate(entry.date)}` : KINDS[entry.kind];
}

export function Desk({ items }: { items: Entry[] }) {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const current = items.find((item) => item.slug === active) ?? null;

  // When the page is hidden (navigated away, kept for Back), forget the hovered item.
  useEffect(() => () => setActive(null), []);

  // Touch screens have no hover, so the item nearest the middle of the screen takes the color.
  useEffect(() => {
    const list = listRef.current;
    if (!list || !window.matchMedia("(hover: none)").matches) return;
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (!record.isIntersecting) continue;
          const slug = (record.target as HTMLElement).dataset.slug ?? null;
          const item = items.find((entry) => entry.slug === slug);
          if (!item) continue;
          setActive(item.slug);
          previewTint(item.color);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    list.querySelectorAll("[data-slug]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  function pick(item: Entry) {
    setActive(item.slug);
    previewTint(item.color);
  }

  function release() {
    if (window.matchMedia("(hover: none)").matches) return;
    setActive(null);
    previewTint(null);
  }

  return (
    <div
      className={styles.wrap}
      onMouseLeave={release}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) release();
      }}
    >
      <ul ref={listRef} className={cx(styles.desk, active && styles.focus)}>
        {items.map((item) => (
          <li key={item.slug} data-slug={item.slug} className={cx(styles.tile, styles[`s${item.desk}`], active === item.slug && styles.on)}>
            <Link
              href={`/jurnal/${item.slug}`}
              transitionTypes={["nav-forward"]}
              className={styles.link}
              onMouseEnter={() => pick(item)}
              onFocus={() => pick(item)}
            >
              <ViewTransition name={`cover-${item.slug}`} share="morph" default="none">
                <Cover color={item.color} pattern={item.cover} image={item.coverImage} active={active === item.slug} eager={item.desk === 1} className={styles.cover}>
                  <span className="cover-chip mono">{KINDS[item.kind]}</span>
                  {item.kind === "kutipan" && (
                    <span className="cover-quote serif" style={{ color: inkOn(item.color) }}>
                      {item.title}
                    </span>
                  )}
                </Cover>
              </ViewTransition>
              {/* A quote is already printed on its cover, so its title stays screen-reader only. */}
              <span className={cx(styles.title, item.kind === "kutipan" && styles.titleQuote)}>{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.cap} aria-live="polite">
        <span className={styles.swatch} style={{ backgroundColor: current?.color ?? NEUTRAL_TINT }} />
        <div className={styles.capText}>
          <p className="mono muted">{current ? kindLine(current) : "Meja"}</p>
          <p className={styles.capTitle}>{current ? current.title : "Pilih satu benda untuk melihat ceritanya."}</p>
        </div>
        {current && (
          <Link href={`/jurnal/${current.slug}`} transitionTypes={["nav-forward"]} className={cx("go", styles.open)} tabIndex={-1} aria-label={`Buka: ${current.title}`}>
            <span className={styles.openLabel}>Buka</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M2 8h11M9 4l4 4-4 4" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  );
}
