import type { Note } from "@/lib/journal/types";
import { NoteCards } from "./NoteCards";
import styles from "./NoteBoard.module.css";

/** The board on the journal page: short notes and quotes as pinned cards, newest first. */
export function NoteBoard({ notes }: { notes: Note[] }) {
  if (notes.length === 0) return null;

  return (
    <section id="papan-coretan" className={styles.board} aria-labelledby="papan">
      <header className={styles.head}>
        <h2 id="papan" className={styles.title}>
          Papan.
        </h2>
        <p className="mono muted">{notes.length} coretan · yang terlalu pendek untuk rak</p>
      </header>
      <NoteCards notes={notes} />
    </section>
  );
}
