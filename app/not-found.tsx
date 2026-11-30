import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingBlock: "clamp(64px, 10vw, 120px)" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(48px, 8vw, 112px)", lineHeight: 0.9, letterSpacing: "-0.055em", fontWeight: 800 }}>
        Tidak ada di meja.
      </h1>
      <p className="muted" style={{ fontSize: 20, maxWidth: 520, margin: "24px 0 32px" }}>
        Halaman ini tidak ada, atau catatannya sudah dipindah. Coba cari di rak jurnal.
      </p>
      <Link href="/jurnal" className="go">
        Buka rak jurnal
      </Link>
    </div>
  );
}
