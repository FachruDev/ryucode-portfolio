import type { Metadata } from "next";
import { Cover } from "@/components/covers/Cover";
import { PointerTilt } from "@/components/covers/PointerTilt";
import { PageTint } from "@/components/journal/PageTint";
import { TintLink } from "@/components/journal/TintLink";
import { PageTransition } from "@/components/site/PageTransition";
import { NEUTRAL_TINT } from "@/lib/color";
import { getSiteSettings } from "@/lib/site/queries";
import { cx } from "@/lib/tint";
import styles from "./tentang.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return { title: "Tentang", description: `Tentang ${settings.name}.` };
}

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <PageTransition>
      <div>
        <PageTint color={settings.portraitColor} />

        <section className={cx("wrap", styles.split)}>
          <PointerTilt className={cx("rise", styles.portraitWrap)}>
            <Cover color={settings.portraitColor} pattern="lengkung" image={settings.portraitImage} className={styles.portrait} eager>
              {!settings.portraitImage && <span className="cover-chip mono">[Foto potret, tegak]</span>}
            </Cover>
          </PointerTilt>
          <div className={cx("rise", styles.intro)}>
            <h1 className={styles.hello}>Halo.</h1>
            <p className={styles.lead}>
              Saya {settings.name}. {settings.intro}
            </p>
            <dl className={styles.facts}>
              <dt className="mono muted">Di</dt>
              <dd>{settings.city}, Indonesia</dd>
              <dt className="mono muted">Peran</dt>
              <dd>{settings.role}</dd>
              <dt className="mono muted">Fokus</dt>
              <dd>{settings.focus}</dd>
              <dt className="mono muted">Sapa</dt>
              <dd>
                {settings.email ? (
                  <a className="navlink" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                ) : (
                  "[email Anda]"
                )}
              </dd>
            </dl>
          </div>
        </section>

        {settings.influences.length > 0 && (
          <section className={cx("wrap", styles.shaped)} aria-labelledby="membentuk">
            <h2 id="membentuk" className={styles.h2}>
              Yang membentuk saya
            </h2>
            <ul className={styles.strip}>
              {settings.influences.map((item) => {
                const body = (
                  <>
                    <Cover color={item.color} pattern={item.cover} className={styles.itemCover}>
                      <span className="cover-chip mono">{item.kind}</span>
                    </Cover>
                    <span className={styles.itemTitle}>{item.title}</span>
                  </>
                );
                return (
                  <li key={`${item.kind}-${item.title}`}>
                    {item.slug ? (
                      <TintLink href={`/jurnal/${item.slug}`} tint={item.color} transitionTypes={["nav-forward"]} className={styles.item}>
                        {body}
                      </TintLink>
                    ) : (
                      <div className={styles.item} data-wake="">
                        {body}
                      </div>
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
