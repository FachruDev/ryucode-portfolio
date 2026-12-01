"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useState, type ReactNode } from "react";
import { isAllowedLink } from "./extensions";
import styles from "./RichEditor.module.css";

type ButtonProps = { label: string; keys?: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode };

function ToolButton({ label, keys, active, disabled, onClick, children }: ButtonProps) {
  return (
    <button
      type="button"
      className={styles.tool}
      aria-label={label}
      title={keys ? `${label} (${keys})` : label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      // Keeps the text selection in the editor while the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

type Props = { editor: Editor; imageOpen: boolean; onToggleImage: () => void };

export function Toolbar({ editor, imageOpen, onToggleImage }: Props) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      heading: e.isActive("heading", { level: 2 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      quote: e.isActive("blockquote"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const [linkError, setLinkError] = useState("");

  function openLink() {
    setHref(state.href);
    setLinkError("");
    setLinkOpen(true);
  }

  function saveLink() {
    let url = href.trim();
    // A bare address like "example.com" or "www.example.com" gets https:// in front.
    if (/^(?!\/)[^\s:/]+\.[^\s]+$/.test(url) && !url.includes("@")) url = `https://${url}`;
    if (/^[^\s:/@]+@[^\s@]+\.[^\s@]+$/.test(url)) url = `mailto:${url}`;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url) {
      chain.unsetLink().run();
      setLinkOpen(false);
      return;
    }
    if (!isAllowedLink(url)) {
      setLinkError("Gunakan alamat yang diawali https://, mailto:, atau / untuk halaman situs ini.");
      return;
    }
    if (editor.state.selection.empty && !state.link) {
      // Nothing selected: the address itself becomes the linked text.
      editor.chain().focus().insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] }).run();
    } else {
      chain.setLink({ href: url }).run();
    }
    setLinkOpen(false);
  }

  return (
    <div className={styles.bar}>
      <div className={styles.tools} role="toolbar" aria-label="Format teks">
        <ToolButton label="Judul bagian" keys="Ctrl+Alt+2" active={state.heading} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          Judul
        </ToolButton>
        <ToolButton label="Tebal" keys="Ctrl+B" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
          <strong>B</strong>
        </ToolButton>
        <ToolButton label="Miring" keys="Ctrl+I" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <em className={styles.serif}>I</em>
        </ToolButton>
        <ToolButton label="Tautan" active={state.link || linkOpen} onClick={() => (linkOpen ? setLinkOpen(false) : openLink())}>
          Tautan
        </ToolButton>
        <span className={styles.sep} aria-hidden="true" />
        <ToolButton label="Kutipan besar" keys="Ctrl+Shift+B" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          Kutipan
        </ToolButton>
        <ToolButton label="Daftar berpoin" keys="Ctrl+Shift+8" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          • Daftar
        </ToolButton>
        <ToolButton label="Daftar bernomor" keys="Ctrl+Shift+7" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1. Daftar
        </ToolButton>
        <ToolButton label="Garis pemisah" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          Pemisah
        </ToolButton>
        <ToolButton label="Sisipkan gambar" active={imageOpen} onClick={onToggleImage}>
          Gambar
        </ToolButton>
        <span className={styles.sep} aria-hidden="true" />
        <ToolButton label="Urungkan" keys="Ctrl+Z" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          ↶
        </ToolButton>
        <ToolButton label="Ulangi" keys="Ctrl+Shift+Z" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          ↷
        </ToolButton>
      </div>

      {linkOpen && (
        <div className={styles.linkRow}>
          <label htmlFor="editor-link" className={styles.linkLabel}>
            Alamat tautan
          </label>
          <input
            id="editor-link"
            type="text"
            inputMode="url"
            value={href}
            autoFocus
            placeholder="https://..."
            aria-invalid={!!linkError}
            aria-describedby={linkError ? "editor-link-error" : undefined}
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                saveLink();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setLinkOpen(false);
                editor.commands.focus();
              }
            }}
          />
          <button type="button" className="cms-btn quiet" onClick={saveLink}>
            Simpan
          </button>
          {state.link && (
            <button
              type="button"
              className="cms-btn quiet"
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                setLinkOpen(false);
              }}
            >
              Hapus tautan
            </button>
          )}
          {linkError && (
            <p id="editor-link-error" className="cms-error" role="alert">
              {linkError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
