"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { clearLocalDrafts } from "./hooks/useLocalDraft";

const LINKS = [
  { href: "/admin", label: "Catatan", match: (p: string) => p === "/admin" || p.startsWith("/admin/catatan") },
  { href: "/admin/coretan", label: "Coretan", match: (p: string) => p.startsWith("/admin/coretan") },
  { href: "/admin/pengaturan", label: "Pengaturan", match: (p: string) => p.startsWith("/admin/pengaturan") },
  { href: "/admin/akun", label: "Akun", match: (p: string) => p.startsWith("/admin/akun") },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    // Autosaved text stays in this browser otherwise; on a shared computer it should not.
    clearLocalDrafts();
    await authClient.signOut();
    router.replace("/admin/masuk");
    router.refresh();
  }

  return (
    <aside className="cms-side">
      <Link href="/admin" className="cms-brand">
        ryucode cms
      </Link>
      <nav aria-label="Menu CMS" className="cms-nav">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={link.match(pathname) ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="cms-side-foot">
        <span className="cms-who mono">{email}</span>
        <a className="cms-plain" href="/" target="_blank" rel="noopener noreferrer">
          Lihat situs
        </a>
        <button type="button" className="cms-plain" onClick={signOut}>
          Keluar
        </button>
      </div>
    </aside>
  );
}
