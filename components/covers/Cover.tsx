import type { ReactNode } from "react";
import { mixHex } from "@/lib/color";
import type { CoverPattern } from "@/lib/journal/types";
import { cx } from "@/lib/tint";
import { CoverArt } from "./patterns";
import styles from "./Cover.module.css";

type Props = {
  color: string;
  pattern: CoverPattern | string;
  /** An uploaded image replaces the drawn pattern. */
  image?: string | null;
  className?: string;
  /** Wakes the art without hover: the desk item in the middle of a phone screen, a pulled-out spine. */
  active?: boolean;
  /** Above-the-fold photo (entry hero, portrait): load it first instead of lazily. */
  eager?: boolean;
  children?: ReactNode;
};

/**
 * Cover art drawn from one color. It wakes up (sun rises, ring turns, door opens) when an
 * enclosing link, button or [data-wake] element is hovered or focused, or when `active` is set.
 * Decorative: the surrounding link or heading names the content.
 */
export function Cover({ color, pattern, image, className, active, eager, children }: Props) {
  return (
    <div className={cx(styles.cover, className)} style={{ backgroundColor: color }} data-active={active ? "true" : undefined} aria-hidden="true">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- object storage images, sized by the container
        <img className={styles.image} src={image} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
      ) : (
        <CoverArt pattern={pattern as CoverPattern} base={color} light={mixHex(color, "#ffffff", 0.45)} dark={mixHex(color, "#000000", 0.6)} />
      )}
      {children}
    </div>
  );
}
