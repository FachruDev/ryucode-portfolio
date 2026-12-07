import { ImageResponse } from "next/og";
import { inkOn, mixHex } from "@/lib/color";
import { getPublishedEntry } from "@/lib/journal/queries";
import { KINDS, formatDate } from "@/lib/journal/types";
import { OG_SIZE, ogFonts } from "@/lib/og/fonts";
import { patternDataUri } from "@/lib/og/pattern";
import { WORDMARK } from "@/lib/site/defaults";
import { siteUrl } from "@/lib/site/url";

export const alt = "Sampul catatan di ryucode";
export const size = OG_SIZE;
export const contentType = "image/png";

// Long titles step down in size so they always fit in three or four lines.
function titleSize(title: string, quote: boolean) {
  const n = title.length;
  if (quote) return n <= 60 ? 68 : n <= 110 ? 54 : 44;
  return n <= 28 ? 92 : n <= 56 ? 72 : n <= 90 ? 58 : 48;
}

/** The entry's share card: its color, its title, and its cover (pattern or photo). */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [data, fonts] = await Promise.all([getPublishedEntry(slug), ogFonts]);
  const host = new URL(siteUrl()).host;

  if (!data) {
    return new ImageResponse(
      (
        <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#0c0c0d", color: "#f2f1ee", fontFamily: "Display", fontSize: 120 }}>
          {WORDMARK}
        </div>
      ),
      { ...size, fonts },
    );
  }

  const { entry } = data;
  const ink = inkOn(entry.color);
  const quote = entry.kind === "kutipan";
  const label = [KINDS[entry.kind], entry.date ? formatDate(entry.date) : null].filter(Boolean).join(" · ");

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: entry.color, color: ink, padding: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, opacity: 0.8 }}>{label}</div>
          <div
            style={{
              display: "flex",
              fontFamily: quote ? "Serif" : "Display",
              fontStyle: quote ? "italic" : "normal",
              fontSize: titleSize(entry.title, quote),
              lineHeight: quote ? 1.04 : 0.96,
              letterSpacing: quote ? "-0.01em" : "-0.045em",
            }}
          >
            {entry.title}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
            <span style={{ fontFamily: "Display", fontSize: 40, letterSpacing: "-0.05em" }}>{WORDMARK}</span>
            <span style={{ fontFamily: "Mono", fontSize: 20, opacity: 0.75 }}>{`${host}/jurnal`}</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            width: 460,
            height: 518,
            borderRadius: 20,
            overflow: "hidden",
            background: mixHex(entry.color, "#000000", 0.88),
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain <img> only */}
          <img src={entry.coverImage ?? patternDataUri(entry.cover, entry.color)} alt="" width={460} height={518} style={{ objectFit: "cover" }} />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
