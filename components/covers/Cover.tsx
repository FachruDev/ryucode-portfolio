import { useId, type CSSProperties, type ReactNode } from "react";
import { mixHex } from "@/lib/color";
import type { CoverPattern } from "@/lib/journal/types";
import { cx } from "@/lib/tint";
import { BACKDROP_PATTERNS, CoverArt, type Photo } from "./patterns";
import styles from "./Cover.module.css";

type Props = {
  color: string;
  pattern: CoverPattern | string;
  /** An uploaded photo. How it shows depends on `photo`. */
  image?: string | null;
  /**
   * "fill": the photo covers the whole cover, no pattern (entry hero, where the reader wants it whole).
   * "frame": the pattern stays and holds the photo, toned in the cover color until the cover wakes.
   */
  photo?: "fill" | "frame";
  className?: string;
  /** Wakes the art without hover: the desk item in the middle of a phone screen, a pulled-out spine. */
  active?: boolean;
  /** Above-the-fold photo (entry hero, portrait): load it first instead of lazily. */
  eager?: boolean;
  children?: ReactNode;
};

function channels(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3));
}

/**
 * Cover art drawn from one color. It wakes up (sun rises, ring turns, door opens) when an
 * enclosing link, button or [data-wake] element is hovered or focused, or when `active` is set.
 * Decorative: the surrounding link or heading names the content.
 */
export function Cover({ color, pattern, image, photo = "frame", className, active, eager, children }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const light = mixHex(color, "#ffffff", 0.45);
  const dark = mixHex(color, "#000000", 0.6);
  const framed = Boolean(image) && photo === "frame";
  const backdrop = framed && BACKDROP_PATTERNS.has(pattern as CoverPattern);
  const toned: Photo | undefined = framed ? { href: image!, filter: `tone-${uid}`, id: uid } : undefined;

  const img = (extra?: string, style?: CSSProperties) => (
    // eslint-disable-next-line @next/next/no-img-element -- object storage images, sized by the container
    <img className={cx(styles.image, extra)} style={style} src={image!} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
  );

  return (
    <div className={cx(styles.cover, className)} style={{ backgroundColor: color }} data-active={active ? "true" : undefined} data-photo={framed ? "" : undefined} aria-hidden="true">
      {image && !framed && img()}

      {toned && (
        // Duotone: grey the photo, then map its shadows, midtones and highlights onto the cover color.
        <svg className={styles.defs} width="0" height="0" focusable="false">
          <filter id={toned.filter} colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              {(["R", "G", "B"] as const).map((c, i) => {
                const Func = `feFunc${c}` as "feFuncR";
                return <Func key={c} type="table" tableValues={[dark, color, light].map((hex) => channels(hex)[i]).join(" ")} />;
              })}
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      {backdrop && (
        <>
          {img()}
          {img(styles.toned, { filter: `url(#${toned!.filter})` })}
        </>
      )}

      {(!image || framed) && <CoverArt pattern={pattern as CoverPattern} base={color} light={light} dark={dark} photo={toned} />}
      {children}
    </div>
  );
}
