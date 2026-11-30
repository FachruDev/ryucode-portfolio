import type { ReactNode } from "react";
import type { CoverPattern } from "@/lib/journal/types";
import styles from "./Cover.module.css";

// Every pattern is drawn in a 100x100 box from one color: `light` and `dark` are mixes of it.
// Class names on the moving parts are what Cover.module.css animates when the cover wakes up.
type Shapes = { light: string; dark: string };

const PATTERNS: Record<CoverPattern, (s: Shapes) => ReactNode> = {
  matahari: ({ light, dark }) => (
    <>
      <g className={styles.rays} stroke={light} strokeWidth="1.6" strokeLinecap="round">
        <path d="M70 8v6M88 20l-4 4M94 38h-6M52 20l4 4M46 38h6" />
      </g>
      <circle className={styles.sun} cx="70" cy="38" r="17" fill={light} />
      <rect className={styles.ground} x="-10" y="68" width="120" height="42" fill={dark} />
    </>
  ),
  lengkung: ({ light, dark }) => (
    <>
      <path className={styles.arch} d="M18 110V58a32 32 0 0 1 64 0v52Z" fill={light} />
      <path className={styles.door} d="M34 110V80a16 16 0 0 1 32 0v30Z" fill={dark} />
    </>
  ),
  garis: ({ dark }) => (
    <g className={styles.stripes} fill={dark}>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-20 + i * 12} y="-10" width="4" height="120" />
      ))}
    </g>
  ),
  terbit: ({ dark }) => <circle className={styles.rise} cx="50" cy="96" r="42" fill={dark} />,
  titik: ({ dark }) => (
    <g className={styles.dots} fill={dark}>
      {Array.from({ length: 64 }, (_, i) => (
        <circle key={i} cx={-6 + (i % 8) * 16} cy={-6 + Math.floor(i / 8) * 16} r="2.6" />
      ))}
    </g>
  ),
  blok: ({ light, dark }) => (
    <>
      <rect className={styles.blockA} x="12" y="14" width="48" height="52" fill={light} />
      <rect className={styles.blockB} x="38" y="40" width="48" height="46" fill={dark} />
    </>
  ),
  cincin: ({ light }) => (
    <>
      <circle className={styles.ring} cx="50" cy="46" r="24" fill="none" stroke={light} strokeWidth="9" pathLength="100" strokeDasharray="82 18" />
      <circle className={styles.ringDot} cx="50" cy="46" r="5" fill={light} />
    </>
  ),
};

export function CoverArt({ pattern, light, dark }: { pattern: CoverPattern } & Shapes) {
  return PATTERNS[pattern]({ light, dark });
}
