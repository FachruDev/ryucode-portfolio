import type { Metadata } from "next";
import { Bricolage_Grotesque, Fragment_Mono, Instrument_Serif } from "next/font/google";
import { WORDMARK } from "@/lib/site/defaults";
import { baseOpenGraph, feedAlternate } from "@/lib/site/metadata";
import { siteUrl } from "@/lib/site/url";
import "./globals.css";

// Bricolage Grotesque: quirky at display sizes, calm at body sizes, so one family carries the whole voice.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"] });
// Instrument Serif: quotes only, always large and italic.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
// Fragment Mono: small labels such as kind, date and captions.
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

export const metadata: Metadata = {
  // Share images, the feed link and canonical URLs resolve against the production address.
  metadataBase: new URL(siteUrl()),
  title: { default: WORDMARK, template: `%s · ${WORDMARK}` },
  description: "Portfolio dan jurnal: proyek yang selesai, buku yang selesai dibaca, dan pendapat yang terbentuk sesudahnya.",
  openGraph: { type: "website", ...baseOpenGraph },
  twitter: { card: "summary_large_image" },
  alternates: { types: feedAlternate },
};

// Runs before first paint so the stored or system theme never flashes the other one.
const themeScript = `(function(){try{var s=localStorage.getItem('theme');var t=s==='light'||s==='dark'?s:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-theme="dark" className={`${display.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
