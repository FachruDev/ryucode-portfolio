"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useTransition, type CSSProperties } from "react";
import { deleteNote, saveNote } from "@/lib/cms/note-actions";
import { initialFormState } from "@/lib/cms/form-state";
import { NOTE_MAX, STATUSES, type Note, type Status } from "@/lib/journal/types";
import { ColorField } from "./ColorField";
import { DraftBanner } from "./DraftBanner";
import { useLocalDraft } from "./hooks/useLocalDraft";
import { useUnsavedGuard } from "./hooks/useUnsavedGuard";
import styles from "./NotesManager.module.css";

type AdminNote = Note & { status: Status };
type Draft = { id: string; body: string; source: string; color: string; draft: boolean };

const EMPTY: Draft = { id: "", body: "", source: "", color: "#C7D36F", draft: false };

// A fixed time zone, so the server render and the browser agree on the text.
function stamp(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

/**
 * Quick capture for the board: one text box, an optional source for quotes, a color. Ctrl+Enter
 * pins it. The list below loads a note back into the box for editing.
 */
export function NotesManager({ notes }: { notes: AdminNote[] }) {
  const [state, action, pending] = useActionState(saveNote, initialFormState);
  // New notes start in the color of the last published one, so a run of notes can share a mood.
  const [draft, setDraft] = useState<Draft>({ ...EMPTY, color: notes.find((n) => n.status === "terbit")?.color ?? EMPTY.color });
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const errors = state.errors ?? {};

  // Only a new note is autosaved; editing an old one starts from its saved text.
  const { recovered, forget, dismiss } = useLocalDraft("note:baru", form, ["body", "source"], { body: "", source: "" }, !draft.id);
  useUnsavedGuard(form, state.ok ? state : null);

  // A successful save clears the box for the next note but keeps the color. Checked while
  // rendering, once per action result, instead of in an effect.
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.ok) setDraft((d) => ({ ...EMPTY, color: d.color }));
  }
  useEffect(() => {
    if (state.ok) forget();
  }, [state, forget]);

  // An empty or too long note sends the cursor straight back to the text box.
  useEffect(() => {
    if (state.errors?.body) box.current?.focus();
  }, [state]);

  function submit() {
    // A second Ctrl+Enter while saving would post the box again.
    if (!form.current || pending) return;
    const data = new FormData(form.current);
    startTransition(() => action(data));
  }

  function edit(note: AdminNote) {
    setDraft({ id: note.id, body: note.body, source: note.source ?? "", color: note.color, draft: note.status === "draf" });
    setConfirming(null);
    box.current?.focus();
    box.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function remove(id: string) {
    const data = new FormData();
    data.set("id", id);
    startDelete(async () => {
      await deleteNote(data);
      setConfirming(null);
      // The note being edited is gone: the box goes back to a new note.
      if (draft.id === id) setDraft((d) => ({ ...EMPTY, color: d.color }));
    });
  }

  const left = NOTE_MAX - draft.body.length;

  return (
    <>
      {recovered && !draft.id && (
        <DraftBanner
          draft={recovered}
          onRestore={() => {
            setDraft((d) => ({ ...d, body: recovered.values.body ?? "", source: recovered.values.source ?? "" }));
            dismiss();
          }}
          onDiscard={() => {
            forget();
            dismiss();
          }}
        />
      )}
      <form
        ref={form}
        className="cms-card cms-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input type="hidden" name="id" value={draft.id} />
        <div className="cms-field">
          <label htmlFor="note-body">{draft.id ? "Sunting coretan" : "Coretan baru"}</label>
          <textarea
            ref={box}
            id="note-body"
            name="body"
            value={draft.body}
            maxLength={NOTE_MAX}
            rows={4}
            placeholder="Apa yang sedang Anda pikirkan? Keluhan, temuan kecil, atau kalimat yang ingin disimpan."
            aria-invalid={!!errors.body}
            aria-describedby="note-count"
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
          />
          <p id="note-count" className={`cms-hint ${styles.count}`} data-warn={left < 80 ? "true" : undefined}>
            Sisa {left} karakter · Ctrl+Enter untuk menempel
          </p>
          {errors.body && <p className="cms-error">{errors.body}</p>}
        </div>
        <div className="cms-field">
          <label htmlFor="note-source">Sumber (kalau ini kutipan)</label>
          <input
            id="note-source"
            name="source"
            type="text"
            maxLength={120}
            value={draft.source}
            placeholder="Contoh: Ursula K. Le Guin"
            onChange={(e) => setDraft({ ...draft, source: e.target.value })}
          />
          {errors.source && <p className="cms-error">{errors.source}</p>}
        </div>
        <ColorField name="color" label="Warna kartu" value={draft.color} onChange={(color) => setDraft({ ...draft, color })} error={errors.color} />
        <label className={styles.check}>
          <input type="checkbox" name="draft" checked={draft.draft} onChange={(e) => setDraft({ ...draft, draft: e.target.checked })} />
          Simpan sebagai draf, jangan tampilkan dulu
        </label>
        {state.message && (
          <p className="cms-status" data-ok={state.ok ? "true" : "false"} role={state.ok ? "status" : "alert"}>
            {state.message}
          </p>
        )}
        <div className="cms-actions">
          <button type="submit" className="cms-btn primary" disabled={pending}>
            {pending ? "Menyimpan..." : draft.id ? "Simpan perubahan" : draft.draft ? "Simpan draf" : "Tempel di papan"}
          </button>
          {draft.id && (
            <button type="button" className="cms-btn quiet" onClick={() => setDraft({ ...EMPTY, color: draft.color })}>
              Batal menyunting
            </button>
          )}
        </div>
      </form>

      <h2 className="cms-legend" style={{ marginTop: 32 }}>
        {notes.length} coretan
      </h2>
      {notes.length === 0 ? (
        <p className="cms-hint">Belum ada coretan. Yang pertama akan muncul di papan halaman Jurnal.</p>
      ) : (
        <ul className="cms-list">
          {notes.map((note) => (
            <li key={note.id} className={styles.note} style={{ "--note": note.color } as CSSProperties}>
              <div>
                <p>{note.body}</p>
                <span className="cms-meta mono muted">
                  <span>{stamp(note.createdAt)}</span>
                  {note.source && <span>{note.source}</span>}
                </span>
              </div>
              <span className="cms-pill" data-status={note.status}>
                {STATUSES[note.status]}
              </span>
              <div className={`cms-actions ${styles.actions}`}>
                <button type="button" className="cms-btn quiet" onClick={() => edit(note)} aria-label={`Sunting coretan: ${note.body.slice(0, 40)}`}>
                  Sunting
                </button>
                {confirming === note.id ? (
                  <button type="button" className="cms-btn primary" disabled={deleting} onClick={() => remove(note.id)}>
                    {deleting ? "Menghapus..." : "Ya, hapus"}
                  </button>
                ) : (
                  <button type="button" className="cms-btn quiet" onClick={() => setConfirming(note.id)} aria-label={`Hapus coretan: ${note.body.slice(0, 40)}`}>
                    Hapus
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
