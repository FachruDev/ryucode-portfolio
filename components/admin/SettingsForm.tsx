"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { Cover } from "@/components/covers/Cover";
import type { Influence, SiteLink } from "@/lib/db/schema";
import { initialFormState } from "@/lib/cms/form-state";
import { saveSettings } from "@/lib/cms/settings-actions";
import { COVERS } from "@/lib/journal/types";
import type { SiteSettings } from "@/lib/site/defaults";
import { ColorField } from "./ColorField";
import { useUnsavedGuard } from "./hooks/useUnsavedGuard";
import { ImageUpload } from "./ImageUpload";

const TEXT_FIELDS = [
  ["name", "Nama", "Tampil di judul beranda dan halaman Tentang."],
  ["role", "Peran", ""],
  ["city", "Kota", ""],
  ["focus", "Fokus", "Dua atau tiga bidang yang Anda tekuni."],
  ["email", "Email publik", "Kosongkan untuk menyembunyikan."],
] as const;

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettings, initialFormState);
  const form = useRef<HTMLFormElement>(null);
  useUnsavedGuard(form, state.ok ? state : null);
  const [portraitColor, setPortraitColor] = useState(initial.portraitColor);
  const [portraitImage, setPortraitImage] = useState(initial.portraitImage ?? "");
  const [links, setLinks] = useState<SiteLink[]>(initial.links);
  const [influences, setInfluences] = useState<Influence[]>(initial.influences);
  const errors = state.errors ?? {};

  const patchLink = (i: number, patch: Partial<SiteLink>) => setLinks(links.map((link, j) => (j === i ? { ...link, ...patch } : link)));
  const patchInfluence = (i: number, patch: Partial<Influence>) =>
    setInfluences(influences.map((item, j) => (j === i ? { ...item, ...patch } : item)));

  return (
    <form
      ref={form}
      className="cms-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="links" value={JSON.stringify(links)} />
      <input type="hidden" name="influences" value={JSON.stringify(influences)} />
      <input type="hidden" name="portraitImage" value={portraitImage} />

      <div className="cms-panel">
        <div className="cms-row">
          {TEXT_FIELDS.map(([name, label, hint]) => (
            <div className="cms-field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input id={name} name={name} type={name === "email" ? "email" : "text"} defaultValue={initial[name]} aria-invalid={!!errors[name]} />
              {hint && <p className="cms-hint">{hint}</p>}
              {errors[name] && <p className="cms-error">{errors[name]}</p>}
            </div>
          ))}
        </div>
        <div className="cms-field">
          <label htmlFor="intro">Perkenalan</label>
          <textarea id="intro" name="intro" defaultValue={initial.intro} rows={3} style={{ minHeight: 88 }} />
        </div>

        <fieldset className="cms-card cms-repeat" style={{ margin: 0 }}>
          <legend className="cms-legend">Tautan di footer</legend>
          {links.map((link, i) => (
            <div className="cms-repeat-row" key={i}>
              <div className="cms-field">
                <label htmlFor={`link-label-${i}`}>Label</label>
                <input id={`link-label-${i}`} type="text" value={link.label} onChange={(e) => patchLink(i, { label: e.target.value })} />
              </div>
              <div className="cms-field">
                <label htmlFor={`link-href-${i}`}>Alamat</label>
                <input id={`link-href-${i}`} type="url" value={link.href} placeholder="https://" onChange={(e) => patchLink(i, { href: e.target.value })} />
              </div>
              <button type="button" className="cms-btn quiet" onClick={() => setLinks(links.filter((_, j) => j !== i))} aria-label={`Hapus tautan ${link.label || i + 1}`}>
                Hapus
              </button>
            </div>
          ))}
          {errors.links && <p className="cms-error">{errors.links}</p>}
          <button type="button" className="cms-btn quiet" onClick={() => setLinks([...links, { label: "", href: "" }])} disabled={links.length >= 8}>
            Tambah tautan
          </button>
        </fieldset>

        <fieldset className="cms-card cms-repeat" style={{ margin: 0 }}>
          <legend className="cms-legend">Yang membentuk saya</legend>
          {influences.map((item, i) => (
            <div className="cms-repeat-row wide" key={i}>
              <div className="cms-field">
                <label htmlFor={`inf-kind-${i}`}>Jenis</label>
                <input id={`inf-kind-${i}`} type="text" value={item.kind} onChange={(e) => patchInfluence(i, { kind: e.target.value })} />
              </div>
              <div className="cms-field">
                <label htmlFor={`inf-title-${i}`}>Judul</label>
                <input id={`inf-title-${i}`} type="text" value={item.title} onChange={(e) => patchInfluence(i, { title: e.target.value })} />
              </div>
              <div className="cms-field">
                <label htmlFor={`inf-color-${i}`}>Warna</label>
                <input id={`inf-color-${i}`} type="color" value={item.color} onChange={(e) => patchInfluence(i, { color: e.target.value.toUpperCase() })} />
              </div>
              <div className="cms-field">
                <label htmlFor={`inf-cover-${i}`}>Pola</label>
                <select id={`inf-cover-${i}`} value={item.cover} onChange={(e) => patchInfluence(i, { cover: e.target.value })}>
                  {COVERS.map((pattern) => (
                    <option key={pattern}>{pattern}</option>
                  ))}
                </select>
              </div>
              <div className="cms-field">
                <label htmlFor={`inf-slug-${i}`}>Catatan terkait</label>
                <input id={`inf-slug-${i}`} type="text" value={item.slug ?? ""} placeholder="slug, opsional" onChange={(e) => patchInfluence(i, { slug: e.target.value })} />
              </div>
              <button type="button" className="cms-btn quiet" onClick={() => setInfluences(influences.filter((_, j) => j !== i))} aria-label={`Hapus ${item.title || i + 1}`}>
                Hapus
              </button>
            </div>
          ))}
          {errors.influences && <p className="cms-error">{errors.influences}</p>}
          <button
            type="button"
            className="cms-btn quiet"
            disabled={influences.length >= 10}
            onClick={() => setInfluences([...influences, { kind: "Buku", title: "", color: "#2E86AB", cover: "lengkung" }])}
          >
            Tambah benda
          </button>
        </fieldset>
      </div>

      <div className="cms-aside">
        <div className="cms-card cms-panel">
          <div data-wake="">
            <Cover color={/^#[0-9a-fA-F]{6}$/.test(portraitColor) ? portraitColor : "#8A8A85"} pattern="lengkung" image={portraitImage || null} className="cms-preview" />
          </div>
          <ColorField name="portraitColor" label="Warna halaman Tentang" value={portraitColor} onChange={setPortraitColor} error={errors.portraitColor} />
          <ImageUpload label="Foto potret (opsional)" onUploaded={(result) => setPortraitImage(result.url)} />
          {portraitImage && (
            <button type="button" className="cms-btn quiet" onClick={() => setPortraitImage("")}>
              Hapus foto potret
            </button>
          )}
          {state.message && (
            <p className="cms-status" data-ok={state.ok} role="status">
              {state.message}
            </p>
          )}
          <button type="submit" className="cms-btn primary" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan pengaturan"}
          </button>
        </div>
      </div>
    </form>
  );
}
