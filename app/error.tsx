"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap" role="alert" style={{ paddingBlock: "clamp(64px, 10vw, 120px)" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(40px, 6vw, 80px)", lineHeight: 0.95, letterSpacing: "-0.05em", fontWeight: 800 }}>
        Halaman ini gagal dimuat.
      </h1>
      <p className="muted" style={{ fontSize: 20, maxWidth: 520, margin: "24px 0 32px" }}>
        Muat ulang bagian ini. Kalau masih gagal, kembali ke beranda.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="button" className="go" onClick={reset}>
          Muat ulang
        </button>
        <Link href="/" className="go">
          Ke beranda
        </Link>
      </div>
    </div>
  );
}
