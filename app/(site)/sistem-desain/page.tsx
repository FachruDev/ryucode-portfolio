import type { Metadata } from "next";
import { Cover } from "@/components/covers/Cover";
import { PointerTilt } from "@/components/covers/PointerTilt";
import { PageTint } from "@/components/journal/PageTint";
import { TintLink } from "@/components/journal/TintLink";
import { contrast, inkOn, mixHex } from "@/lib/color";
import { contentColors, coverMotions, motion, neutralTint, radii, themes, tintRule, type } from "@/lib/design/tokens";
import { COVERS } from "@/lib/journal/types";
import styles from "./sistem-desain.module.css";

export const metadata: Metadata = {
  title: "Sistem desain",
  description: "Warna, huruf, sampul, dan gerak di balik ryucode.",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return (
    <div className="wrap">
      <PageTint color={neutralTint} />

      <header className={`rise ${styles.head}`}>
        <p className="mono muted">Sistem desain · Bunglon</p>
        <h1 className={styles.title}>Warna ikut isi.</h1>
        <p className={styles.lead}>
          Situs ini tidak punya warna merek. Setiap catatan membawa satu warna, dan seluruh halaman ikut berubah saat benda itu disentuh, digulir ke tengah layar, atau dibuka.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="warna">
        <h2 id="warna" className={styles.h2}>
          Warna isi
        </h2>
        <p className="mono muted">{tintRule}</p>
        <ul className={styles.swatches}>
          {contentColors.map((color) => {
            const darkBg = mixHex(color.hex, themes.dark.base, themes.dark.mix);
            const lightBg = mixHex(color.hex, themes.light.base, themes.light.mix);
            return (
              <li key={color.hex}>
                <TintLink href="#warna" tint={color.hex} className={styles.swatch} scroll={false}>
                  <span className={styles.chip} style={{ backgroundColor: color.hex, color: inkOn(color.hex) }}>
                    {color.hex}
                  </span>
                  <span className={styles.swatchName}>{color.name}</span>
                  <span className="mono muted">
                    redup {contrast(themes.dark.muted, darkBg).toFixed(1)} : 1 gelap · {contrast(themes.light.muted, lightBg).toFixed(1)} : 1 terang
                  </span>
                </TintLink>
              </li>
            );
          })}
        </ul>
        <p className={styles.note}>Arahkan kursor ke warna mana pun: latar halaman ikut. Rasio dihitung dengan rumus WCAG untuk teks redup, kasus terburuk.</p>
      </section>

      <section className={styles.section} aria-labelledby="sampul">
        <h2 id="sampul" className={styles.h2}>
          Sampul sementara
        </h2>
        <ul className={styles.covers}>
          {COVERS.map((pattern, i) => {
            const color = contentColors[i].hex;
            return (
              <li key={pattern}>
                <TintLink href="#sampul" tint={color} className={styles.coverItem} scroll={false}>
                  <Cover color={color} pattern={pattern} className={styles.coverArt} />
                  <span className={styles.swatchName}>{pattern}</span>
                  <span className="mono muted">{coverMotions[pattern]}</span>
                </TintLink>
              </li>
            );
          })}
        </ul>
        <PointerTilt className={styles.tiltDemo}>
          <Cover color="#7B5EA7" pattern="cincin" className={styles.tiltCover} />
          <p className="mono muted">Ikuti kursor: lapisan bergeser beberapa piksel, dipakai di potret dan sampul catatan.</p>
        </PointerTilt>
      </section>

      <section className={styles.section} aria-labelledby="huruf">
        <h2 id="huruf" className={styles.h2}>
          Huruf
        </h2>
        <dl className={styles.typeList}>
          {type.map((item) => (
            <div key={item.role} className={styles.typeRow}>
              <dt className="mono muted">
                {item.role}
                <br />
                {item.family} · {item.spec}
              </dt>
              <dd data-role={item.role}>{item.sample}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="gerak">
        <h2 id="gerak" className={styles.h2}>
          Gerak
        </h2>
        <p className="mono muted">Kurva untuk semuanya: {motion.ease}</p>
        <dl className={styles.typeList}>
          {motion.durations.map((item) => (
            <div key={item.name} className={styles.typeRow}>
              <dt className="mono muted">{item.ms} ms</dt>
              <dd>
                <strong>{item.name}.</strong> {item.note}
              </dd>
            </div>
          ))}
          <div className={styles.typeRow}>
            <dt className="mono muted">Gerak dikurangi</dt>
            <dd>{motion.reduced}</dd>
          </div>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="bentuk">
        <h2 id="bentuk" className={styles.h2}>
          Bentuk dan kontrol
        </h2>
        <dl className={styles.typeList}>
          {radii.map((item) => (
            <div key={item.name} className={styles.typeRow}>
              <dt className="mono muted">{item.value}</dt>
              <dd>{item.name}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.controls}>
          <TintLink href="/jurnal" tint={neutralTint} className="go">
            Tombol aksi
          </TintLink>
          <TintLink href="/jurnal" tint={neutralTint} className="navlink">
            Tautan navigasi
          </TintLink>
          <span className="cover-chip mono" style={{ position: "static" }}>
            Label jenis
          </span>
        </div>
      </section>
    </div>
  );
}
