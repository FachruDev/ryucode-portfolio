import { ImageResponse } from "next/og";
import { inkOn } from "@/lib/color";
import { contentColors } from "@/lib/design/tokens";
import { getPublishedEntries } from "@/lib/journal/queries";
import type { Kind } from "@/lib/journal/types";
import { OG_SIZE, ogFonts } from "@/lib/og/fonts";
import { WORDMARK } from "@/lib/site/defaults";
import { getSiteSettings } from "@/lib/site/queries";
import { siteUrl } from "@/lib/site/url";

export const alt = "ryucode: meja kerja dan rak jurnal";
export const size = OG_SIZE;
export const contentType = "image/png";

const BASE = "#0c0c0d";
const INK = "#f2f1ee";

// Width tells the kind, as on the shelf: boxes are wide, cards are thin.
const WIDTH: Record<Kind, number> = { dikerjakan: 84, dibaca: 56, kutipan: 42, pendapat: 66 };

type Spine = { key: string; color: string; kind: Kind };

/** The same marks as the shelf: a box lid, two book bands, a card pin, a notebook strap. */
function Marks({ kind }: { kind: Kind }) {
  const shade = "rgba(0,0,0,0.24)";
  if (kind === "dikerjakan") return <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0, height: "18%", background: "rgba(255,255,255,0.22)", borderRadius: "6px 6px 0 0" }} />;
  if (kind === "dibaca")
    return (
      <>
        <div style={{ display: "flex", position: "absolute", top: 20, left: 0, right: 0, height: 6, background: shade }} />
        <div style={{ display: "flex", position: "absolute", top: 32, left: 0, right: 0, height: 6, background: shade }} />
      </>
    );
  if (kind === "kutipan") return <div style={{ display: "flex", position: "absolute", top: 14, left: 16, width: 10, height: 10, borderRadius: 5, background: shade }} />;
  return <div style={{ display: "flex", position: "absolute", top: 0, bottom: 0, right: "20%", width: 5, background: "rgba(0,0,0,0.3)" }} />;
}

// Stable height per spine, so the card does not change between builds for the same shelf.
function height(seed: string) {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return 150 + (Math.abs(h) % 120);
}

/** The site's share card: the wordmark, the owner's name, and the shelf in the entries' colors. */
export default async function Image() {
  const [entries, settings, fonts] = await Promise.all([getPublishedEntries(), getSiteSettings(), ogFonts]);
  // An empty shelf still shows the palette the entries will come from.
  const kinds: Kind[] = ["dikerjakan", "dibaca", "kutipan", "pendapat"];
  const spines: Spine[] = entries.length
    ? entries.slice(0, 12).map((entry) => ({ key: entry.slug, color: entry.color, kind: entry.kind }))
    : contentColors.map((color, i) => ({ key: color.name, color: color.hex, kind: kinds[i % kinds.length] }));

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: BASE, color: INK, padding: "56px 64px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Mono", fontSize: 22, opacity: 0.7 }}>
          <span>{new URL(siteUrl()).host}</span>
          <span>portfolio · jurnal</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 40, fontFamily: "Display", letterSpacing: "-0.055em", lineHeight: 0.9 }}>
          <span style={{ fontSize: 104 }}>Meja kerja</span>
          <span style={{ fontSize: 104 }}>{`${settings.name}.`}</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: "auto" }}>
          {spines.map((spine) => (
            <div
              key={spine.key}
              style={{ display: "flex", position: "relative", width: WIDTH[spine.kind], height: height(spine.key), background: spine.color, borderRadius: spine.kind === "kutipan" ? "3px 3px 0 0" : "6px 6px 0 0", color: inkOn(spine.color) }}
            >
              <Marks kind={spine.kind} />
            </div>
          ))}
          <div style={{ display: "flex", marginLeft: "auto", marginBottom: 20, fontFamily: "Display", fontSize: 56, letterSpacing: "-0.05em" }}>{WORDMARK}</div>
        </div>
        <div style={{ display: "flex", height: 18, marginLeft: -64, marginRight: -64, background: "#2a2826" }} />
      </div>
    ),
    { ...size, fonts },
  );
}
