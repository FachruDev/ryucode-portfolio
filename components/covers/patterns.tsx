import type { CSSProperties, ReactNode } from "react";
import type { CoverPattern } from "@/lib/journal/types";
import styles from "./Cover.module.css";

// Each pattern is a stack of 100x100 layers drawn from one color (`base`, plus a `light` and a
// `dark` mix of it). Covers come in every proportion, from wide desk tiles to tall book covers,
// so every layer says how it fits its box:
//   texture  fills the box and may be cropped (stripes, dots)
//   band     stretches to the box (ground lines), so it always sits at the same height
//   figure   always shows whole (sun, arch, ring); `align` picks where it sits
// Class names on the moving parts are what Cover.module.css animates when the cover wakes.
//
// With a photo, the pattern stays and frames it. Backdrop patterns (sun, stripes, dots) draw over
// the photo, which Cover puts behind them; the others hold the photo inside one of their shapes.
type Colors = { base: string; light: string; dark: string };
export type Photo = { href: string; filter: string; id: string };
type Layer = { fit: "texture" | "band" | "figure"; align?: string; depth: number; art: ReactNode };

export const BACKDROP_PATTERNS = new Set<CoverPattern>(["matahari", "garis", "titik"]);

const FIT = { texture: "xMidYMid slice", band: "none" } as const;

/** The photo cropped to one shape: full color underneath, the toned copy on top fades out on wake. */
function Window({ photo, name, box, children }: { photo: Photo; name: string; box: [number, number, number, number]; children: ReactNode }) {
  const clip = `${photo.id}-${name}`;
  const [x, y, width, height] = box;
  const image = { href: photo.href, x, y, width, height, preserveAspectRatio: "xMidYMid slice" };
  return (
    <>
      <clipPath id={clip}>{children}</clipPath>
      <g clipPath={`url(#${clip})`}>
        <image {...image} />
        <image {...image} className={styles.toned} filter={`url(#${photo.filter})`} />
      </g>
    </>
  );
}

const PATTERNS: Record<CoverPattern, (c: Colors, photo?: Photo) => Layer[]> = {
  matahari: ({ light, dark }, photo) => [
    {
      fit: "figure",
      align: "xMidYMid",
      depth: 1,
      art: (
        <g className={styles.sunRig}>
          <g className={styles.rays} stroke={light} strokeWidth="2" strokeLinecap="round">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="50" y1="15" x2="50" y2="21" transform={`rotate(${i * 30} 50 42)`} />
            ))}
          </g>
          <circle className={styles.sun} cx="50" cy="42" r="16" fill={light} />
        </g>
      ),
    },
    { fit: "band", depth: 0.5, art: <rect className={styles.ground} x="-10" y={photo ? 78 : 70} width="120" height="40" fill={dark} /> },
  ],

  lengkung: ({ base, light, dark }, photo) => [
    {
      fit: "figure",
      align: "xMidYMax",
      depth: 1,
      art: photo ? (
        <>
          <path className={styles.archLine} d="M16 112V58a34 34 0 0 1 68 0v54" fill="none" stroke={light} strokeWidth="1.5" />
          <g className={styles.arch}>
            <Window photo={photo} name="arch" box={[16, 24, 68, 88]}>
              <path d="M16 112V58a34 34 0 0 1 68 0v54Z" />
            </Window>
          </g>
        </>
      ) : (
        <>
          <path className={styles.arch} d="M16 112V58a34 34 0 0 1 68 0v54Z" fill={light} />
          <path d="M32 112V74a18 18 0 0 1 36 0v38Z" fill={dark} />
          <circle className={styles.lamp} cx="50" cy="80" r="5" fill={light} />
          <path className={styles.door} d="M32 112V74a18 18 0 0 1 36 0v38Z" fill={base} />
        </>
      ),
    },
  ],

  garis: ({ dark }) => [
    {
      fit: "texture",
      depth: 0.6,
      art: (
        <g fill={dark}>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} className={styles.stripe} x={-20 + i * 12} y="-12" width="4" height="124" style={{ "--i": i } as CSSProperties} />
          ))}
        </g>
      ),
    },
  ],

  terbit: ({ light, dark }, photo) => [
    {
      fit: "figure",
      align: "xMidYMax",
      depth: 1,
      art: (
        <g className={styles.rise}>
          <circle className={styles.halo} cx="50" cy="96" r="50" fill="none" stroke={light} strokeWidth="1.5" />
          {photo ? (
            <Window photo={photo} name="rise" box={[10, 56, 80, 80]}>
              <circle cx="50" cy="96" r="40" />
            </Window>
          ) : (
            <circle cx="50" cy="96" r="40" fill={dark} />
          )}
        </g>
      ),
    },
  ],

  titik: ({ dark }) => [
    {
      fit: "texture",
      depth: 0.6,
      art: (
        <g fill={dark}>
          {Array.from({ length: 64 }, (_, i) => {
            const col = i % 8;
            const row = Math.floor(i / 8);
            // Distance from the middle sets the delay, so the dots swell outward like a ripple.
            const d = Math.hypot(col - 3.5, row - 3.5);
            return <circle key={i} className={styles.dot} cx={-6 + col * 16} cy={-6 + row * 16} r="2.6" style={{ "--d": d.toFixed(2) } as CSSProperties} />;
          })}
        </g>
      ),
    },
  ],

  blok: ({ light, dark }, photo) => [
    {
      fit: "figure",
      align: "xMidYMid",
      depth: 1,
      art: (
        <>
          {photo ? (
            <g className={styles.blockA}>
              <Window photo={photo} name="block" box={[10, 10, 52, 58]}>
                <rect x="10" y="10" width="52" height="58" />
              </Window>
            </g>
          ) : (
            <rect className={styles.blockA} x="14" y="16" width="44" height="48" fill={light} />
          )}
          <rect className={styles.blockB} x={photo ? 46 : 40} y={photo ? 52 : 40} width={photo ? 38 : 44} height={photo ? 36 : 44} fill={dark} />
          <rect className={styles.blockC} x="66" y="16" width="16" height="16" fill="none" stroke={light} strokeWidth="2" />
        </>
      ),
    },
  ],

  cincin: ({ light }, photo) => [
    {
      fit: "figure",
      align: "xMidYMid",
      depth: 1,
      art: (
        <>
          {photo && (
            <g className={styles.lens}>
              <Window photo={photo} name="lens" box={[28, 28, 44, 44]}>
                <circle cx="50" cy="50" r="22" />
              </Window>
            </g>
          )}
          <circle className={styles.ring} cx="50" cy="50" r="26" fill="none" stroke={light} strokeWidth="9" pathLength="100" />
          {!photo && <circle className={styles.ringDot} cx="50" cy="50" r="6" fill={light} />}
        </>
      ),
    },
  ],
};

export function CoverArt({ pattern, photo, ...colors }: { pattern: CoverPattern; photo?: Photo } & Colors) {
  const layers = (PATTERNS[pattern] ?? PATTERNS.blok)(colors, photo);
  return layers.map((layer, i) => (
    <svg
      key={i}
      className={styles.layer}
      data-fit={layer.fit}
      style={{ "--depth": layer.depth } as CSSProperties}
      viewBox="0 0 100 100"
      preserveAspectRatio={layer.fit === "figure" ? `${layer.align ?? "xMidYMid"} meet` : FIT[layer.fit]}
      focusable="false"
    >
      {layer.art}
    </svg>
  ));
}
