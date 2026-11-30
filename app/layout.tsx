import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Fragment_Mono, Instrument_Serif } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { site } from "@/lib/site";
import "./globals.css";

// Bricolage Grotesque: quirky at display sizes, calm at body sizes, so one family carries the whole voice.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"] });
// Instrument Serif: quotes only, always large and italic.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
// Fragment Mono: small labels such as kind, date and captions.
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: site.wordmark, template: `%s · ${site.wordmark}` },
  description: "Portfolio dan jurnal: proyek yang selesai, buku yang selesai dibaca, dan pendapat yang terbentuk sesudahnya.",
};

// Runs before first paint so the stored or system theme never flashes the other one.
const themeScript = `(function(){try{var s=localStorage.getItem('theme');var t=s==='light'||s==='dark'?s:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-theme="dark" className={`${display.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#isi">
          Langsung ke isi
        </a>
        <header className="wrap site-header">
          <Link className="wordmark" href="/" transitionTypes={["nav-lateral"]}>
            {site.wordmark}
          </Link>
          <SiteNav />
        </header>
        <main id="isi">{children}</main>
        <footer className="wrap site-footer">
          <p className="footer-mark" aria-hidden="true">
            {site.wordmark}
          </p>
          <div className="footer-row mono muted">
            <span>
              © 2026 {site.name}
            </span>
            {site.email ? (
              <a className="navlink" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            ) : (
              <span>[email Anda]</span>
            )}
            {site.links.length > 0 && (
              <span className="footer-links">
                {site.links.map((link) => (
                  <a key={link.href} className="navlink" href={link.href}>
                    {link.label}
                  </a>
                ))}
              </span>
            )}
          </div>
        </footer>
      </body>
    </html>
  );
}
