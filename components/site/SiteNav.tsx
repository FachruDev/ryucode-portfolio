"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/jurnal", label: "Jurnal" },
  { href: "/tentang", label: "Tentang" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className="site-nav">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="navlink"
          transitionTypes={["nav-lateral"]}
          aria-current={pathname === link.href || pathname.startsWith(`${link.href}/`) ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
      <ThemeToggle />
    </nav>
  );
}
