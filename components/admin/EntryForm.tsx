"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Cover } from "@/components/covers/Cover";
import { saveEntry } from "@/lib/cms/entry-actions";
import { initialFormState } from "@/lib/cms/form-state";
import { DESK_SLOTS, KINDS, STATUSES, type CoverPattern, type Kind, type ProjectFacts, type Status } from "@/lib/journal/types";
import { ColorField } from "./ColorField";
import { CoverPicker } from "./CoverPicker";
import { DraftBanner } from "./DraftBanner";
import { useLocalDraft } from "./hooks/useLocalDraft";
import { useUnsavedGuard } from "./hooks/useUnsavedGuard";
import { RichEditor } from "./editor/RichEditor";
import { ImageUpload } from "./ImageUpload";

export type EntryFormValues = {
  id: string;
  title: string;
  slug: string;
  kind: Kind;
  status: Status;
  date: string;
  color: string;
  cover: CoverPattern;
  coverImage: string;
  excerpt: string;
  body: string;
  desk: string;
  source: string;
  project: ProjectFacts | null;
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * `imageBase` is the public URL of our bucket, used by the editor to refuse foreign images.
 * `justCreated` is set on the first visit after a new entry was saved: its local draft is done.
 */
export function EntryForm({ initial, imageBase, justCreated }: { initial: EntryFormValues; imageBase: string; justCreated?: boolean }) {
  const [state, action, pending] = useActionState(saveEntry, initialFormState);
  const form = useRef<HTMLFormElement>(null);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [kind, setKind] = useState<Kind>(initial.kind);
  const [color, setColor] = useState(initial.color);
  const [cover, setCover] = useState<CoverPattern>(initial.cover);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const errors = state.errors ?? {};

  // Text restored from this browser's autosave goes into the uncontrolled fields; bumping the key
  // remounts them with it.
  const [restored, setRestored] = useState<Record<string, string> | null>(null);
  const [restoreKey, setRestoreKey] = useState(0);
  const { recovered, forget, dismiss } = useLocalDraft(`entry:${initial.id || "baru"}`, form, ["title", "excerpt", "body"], {
    title: initial.title,
    excerpt: initial.excerpt,
    body: initial.body,
  });
  useUnsavedGuard(form, state.ok ? state : null);

  // A save that reached the server makes the local copy unnecessary. A new entry redirects on save,
  // so its draft is dropped on the first visit to the created entry instead.
  useEffect(() => {
    if (state.ok) forget();
  }, [state, forget]);
  useEffect(() => {
    if (!justCreated) return;
    try {
      window.localStorage.removeItem("ryucode:draft:entry:baru");
    } catch {
      // Storage unavailable: nothing was saved there either.
    }
  }, [justCreated]);

  function restore() {
    if (!recovered) return;
    const values = recovered.values;
    if (values.title !== undefined) {
      setTitle(values.title);
      if (!slugTouched) setSlug(slugify(values.title));
    }
    setRestored(values);
    setRestoreKey((k) => k + 1);
    dismiss();
  }

  return (
    <>
      {recovered && (
        <DraftBanner
          draft={recovered}
          onRestore={restore}
          onDiscard={() => {
            forget();
            dismiss();
          }}
        />
      )}
    <form
      ref={form}
      className="cms-form"
      noValidate
      onSubmit={(event) => {
        // Dispatching ourselves keeps the fields as typed; a plain form action would reset them.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="coverImage" value={coverImage} />

      <div className="cms-panel">
        <div className="cms-field">
          <label htmlFor="title">Judul</label>
          <input
            id="title"
            name="title"
            type="text"
            value={title}
            aria-invalid={!!errors.title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
          {errors.title && <p className="cms-error">{errors.title}</p>}
        </div>

        <div className="cms-row">
          <div className="cms-field">
            <label htmlFor="slug">Alamat</label>
            <input
              id="slug"
              name="slug"
              type="text"
              value={slug}
              aria-invalid={!!errors.slug}
              aria-describedby="slug-hint"
              spellCheck={false}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
            />
            <p id="slug-hint" className="cms-hint">
              /jurnal/{slug || "..."}
            </p>
            {errors.slug && <p className="cms-error">{errors.slug}</p>}
          </div>
          <div className="cms-field">
            <label htmlFor="kind">Jenis</label>
            <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              {Object.entries(KINDS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="cms-field">
          <label htmlFor="excerpt">Ringkasan</label>
          <textarea key={`excerpt-${restoreKey}`} id="excerpt" name="excerpt" defaultValue={restored?.excerpt ?? initial.excerpt} rows={3} style={{ minHeight: 88 }} aria-invalid={!!errors.excerpt} />
          <p className="cms-hint">Satu atau dua kalimat. Tampil di rak dan di atas isi catatan.</p>
          {errors.excerpt && <p className="cms-error">{errors.excerpt}</p>}
        </div>

        <RichEditor key={`body-${restoreKey}`} name="body" label="Isi catatan" defaultValue={restored?.body ?? initial.body} imageBase={imageBase} error={errors.body} />

        {(kind === "dibaca" || kind === "kutipan") && (
          <div className="cms-field">
            <label htmlFor="source">{kind === "kutipan" ? "Sumber kutipan" : "Penulis atau sumber"}</label>
            <input id="source" name="source" type="text" defaultValue={initial.source} />
          </div>
        )}

        {kind === "dikerjakan" && (
          <fieldset className="cms-card" style={{ margin: 0 }}>
            <legend className="cms-legend">Data proyek</legend>
            <div className="cms-row">
              {(
                [
                  ["projectName", "Nama proyek", initial.project?.name],
                  ["projectYear", "Tahun", initial.project?.year],
                  ["projectRole", "Peran", initial.project?.role],
                  ["projectStack", "Teknologi", initial.project?.stack],
                ] as const
              ).map(([name, label, value]) => (
                <div className="cms-field" key={name}>
                  <label htmlFor={name}>{label}</label>
                  <input id={name} name={name} type="text" defaultValue={value ?? ""} />
                </div>
              ))}
              {(
                [
                  ["projectUrl", "Tautan demo atau situs", initial.project?.url],
                  ["projectRepo", "Tautan kode", initial.project?.repo],
                ] as const
              ).map(([name, label, value]) => (
                <div className="cms-field" key={name}>
                  <label htmlFor={name}>{label}</label>
                  <input id={name} name={name} type="url" inputMode="url" placeholder="https://" defaultValue={value ?? ""} aria-invalid={!!errors[name]} />
                  {errors[name] && <p className="cms-error">{errors[name]}</p>}
                </div>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div className="cms-aside">
        <div className="cms-card cms-panel">
          <div className="cms-row">
            <div className="cms-field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" defaultValue={initial.status}>
                {Object.entries(STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="cms-field">
              <label htmlFor="date">Tanggal</label>
              <input id="date" name="date" type="date" defaultValue={initial.date} aria-invalid={!!errors.date} />
            </div>
          </div>
          <div className="cms-field">
            <label htmlFor="desk">Posisi di meja beranda</label>
            <select id="desk" name="desk" defaultValue={initial.desk} aria-describedby="desk-hint">
              <option value="">Tidak di meja</option>
              {DESK_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  Slot {slot}
                  {slot === 1 ? " (paling besar)" : ""}
                </option>
              ))}
            </select>
            <p id="desk-hint" className="cms-hint">
              Benda yang sudah ada di slot itu akan turun dari meja.
            </p>
          </div>
          {state.message && (
            <p className="cms-status" data-ok={state.ok} role="status">
              {state.message}
            </p>
          )}
          <button type="submit" className="cms-btn primary" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>

        <div className="cms-card cms-panel">
          <div data-wake="">
            <Cover color={/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#8A8A85"} pattern={cover} image={coverImage || null} className="cms-preview" />
          </div>
          <ColorField name="color" label="Warna catatan" value={color} onChange={setColor} error={errors.color} />
          <CoverPicker name="cover" color={/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#8A8A85"} image={coverImage || null} value={cover} onChange={setCover} />
          <ImageUpload label="Foto sampul (opsional)" onUploaded={(result) => setCoverImage(result.url)} />
          {coverImage && (
            <button type="button" className="cms-btn quiet" onClick={() => setCoverImage("")}>
              Hapus foto sampul
            </button>
          )}
          <p className="cms-hint">Foto tampil di dalam pola yang dipilih, diwarnai dengan warna catatan sampai disentuh. Di halaman catatan foto tampil utuh.</p>
          {errors.coverImage && <p className="cms-error">{errors.coverImage}</p>}
        </div>
      </div>
    </form>
    </>
  );
}
