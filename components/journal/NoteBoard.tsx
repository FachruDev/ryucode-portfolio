"use client";

import type { CSSProperties } from "react";
import { inkOn } from "@/lib/color";
import type { Note } from "@/lib/journal/types";
import { cx, previewTint } from "@/lib/tint";
import styles from "./NoteBoard.module.css";

// Same day on the server and in every browser: dates are read in Jakarta time.
function noteDate(iso: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")}.${get("month")}.${get("year")}`;
}

// A stable small tilt per note, so cards look pinned by hand and stay put between visits.
function tilt(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 29) - 14) / 10;
}

/** The board on the journal page: short notes and quotes as pinned cards, newest first. */
export function NoteBoard({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return null;

  return (
    <section className={styles.board} aria-labelledby="papan">
      <header className={styles.head}>
        <h2 id="papan" className={styles.title}>
          Papan.
        </h2>
        <p className="mono muted">{notes.length} coretan · yang terlalu pendek untuk rak</p>
      </header>
      <ul className={styles.cards}>
        {notes.map((note) => (
          <li
            key={note.id}
            className={cx(styles.card, note.source && styles.quote)}
            style={{ backgroundColor: note.color, color: inkOn(note.color), "--tilt": `${tilt(note.id)}deg` } as CSSProperties}
            onMouseEnter={() => previewTint(note.color)}
            onMouseLeave={() => previewTint(null)}
          >
            <time className={cx("mono", styles.date)} dateTime={note.createdAt}>
              {noteDate(note.createdAt)}
            </time>
            {note.source ? (
              <figure className={styles.figure}>
                <blockquote className="serif">{note.body}</blockquote>
                <figcaption className="mono">{note.source}</figcaption>
              </figure>
            ) : (
              <p className={styles.text}>{note.body}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
