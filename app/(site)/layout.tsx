import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { Wordmark } from "@/components/site/Wordmark";
import { WORDMARK } from "@/lib/site/defaults";
import { getSiteSettings } from "@/lib/site/queries";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();

  return (
    <>
      <a className="skip-link" href="#isi">
        Langsung ke isi
      </a>
      <header className="wrap site-header">
        <Link className="wordmark" href="/" transitionTypes={["nav-lateral"]}>
          {WORDMARK}
        </Link>
        <SiteNav />
      </header>
      <main id="isi">{children}</main>
      <footer className="wrap site-footer">
        <Wordmark text={WORDMARK} />
        <div className="footer-row mono muted">
          <span>© 2026 {settings.name}</span>
          {settings.email ? (
            <a className="navlink" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          ) : (
            <span>[email Anda]</span>
          )}
          {settings.links.length > 0 && (
            <span className="footer-links">
              {settings.links.map((link) => (
                <a key={link.href} className="navlink" href={link.href} rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </span>
          )}
        </div>
      </footer>
    </>
  );
}
