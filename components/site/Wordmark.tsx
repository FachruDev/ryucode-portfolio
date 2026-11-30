import styles from "./Wordmark.module.css";

/** The footer wordmark. Each letter stands like a book: point at one and it is pulled out. */
export function Wordmark({ text }: { text: string }) {
  return (
    <p className={styles.mark} aria-label={text}>
      {Array.from(text).map((letter, i) => (
        <span key={i} className={styles.letter} aria-hidden="true">
          {letter}
        </span>
      ))}
    </p>
  );
}
