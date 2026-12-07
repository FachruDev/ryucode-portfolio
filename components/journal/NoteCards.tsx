"use client";

import type { CSSProperties } from "react";
import { inkOn } from "@/lib/color";
import type { Note } from "@/lib/journal/types";
import { cx, previewTint } from "@/lib/tint";
import styles from "./NoteCards.module.css";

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

/** Notes as pinned cards, newest first. Hovering a card gives the page its color. */
export function NoteCards({ notes, fill }: { notes: Note[]; fill?: boolean }) {
  return (
    <ul className={cx(styles.cards, fill && styles.fill)}>
      {notes.map((note) => (
        <li
          key={note.id}
          className={styles.card}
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
  );
}
