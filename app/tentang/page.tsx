import type { Metadata } from "next";
import { Cover } from "@/components/Cover";
import { PageTint } from "@/components/PageTint";
import { PageTransition } from "@/components/PageTransition";
import { TintLink } from "@/components/TintLink";
import { NEUTRAL_TINT } from "@/lib/color";
import { site } from "@/lib/site";
import { cx } from "@/lib/tint";
import styles from "./tentang.module.css";

export const metadata: Metadata = {
  title: "Tentang",
  description: `Tentang ${site.name}.`,
};

export default function AboutPage() {
  return (
    <PageTransition>
      <div>
        <PageTint color={site.portraitColor} />

        <section className={cx("wrap", styles.split)}>
          <Cover color={site.portraitColor} pattern="lengkung" className={cx("rise", styles.portrait)}>
            <span className="cover-chip mono">[Foto potret, tegak]</span>
          </Cover>
          <div className={cx("rise", styles.intro)}>
            <h1 className={styles.hello}>Halo.</h1>
            <p className={styles.lead}>
              Saya {site.name}. {site.intro}
            </p>
            <dl className={styles.facts}>
              <dt className="mono muted">Di</dt>
              <dd>{site.city}, Indonesia</dd>
              <dt className="mono muted">Peran</dt>
              <dd>{site.role}</dd>
              <dt className="mono muted">Fokus</dt>
              <dd>{site.focus}</dd>
              <dt className="mono muted">Sapa</dt>
              <dd>{site.email ? <a className="navlink" href={`mailto:${site.email}`}>{site.email}</a> : "[email Anda]"}</dd>
            </dl>
          </div>
        </section>

        {site.influences.length > 0 && (
          <section className={cx("wrap", styles.shaped)} aria-labelledby="membentuk">
            <h2 id="membentuk" className={styles.h2}>
              Yang membentuk saya
            </h2>
            <ul className={styles.strip}>
              {site.influences.map((item) => {
                const body = (
                  <>
                    <Cover color={item.color} pattern={item.cover} className={styles.itemCover}>
                      <span className="cover-chip mono">{item.kind}</span>
                    </Cover>
                    <span className={styles.itemTitle}>{item.title}</span>
                  </>
                );
                return (
                  <li key={item.title}>
                    {item.slug ? (
                      <TintLink href={`/jurnal/${item.slug}`} tint={item.color} transitionTypes={["nav-forward"]} className={styles.item}>
                        {body}
                      </TintLink>
                    ) : (
                      <div className={styles.item}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className={cx("wrap", styles.end)}>
          <p className="mono muted">Semua yang saya kerjakan dan baca ada di rak.</p>
          <TintLink href="/jurnal" tint={NEUTRAL_TINT} className="go" transitionTypes={["nav-lateral"]}>
            Buka rak jurnal
          </TintLink>
        </section>
      </div>
    </PageTransition>
  );
}
