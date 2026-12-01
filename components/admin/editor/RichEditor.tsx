"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useMemo, useState } from "react";
import prose from "@/components/journal/Prose.module.css";
import { cx } from "@/lib/tint";
import { ImageUpload } from "../ImageUpload";
import { editorExtensions } from "./extensions";
import { Toolbar } from "./Toolbar";
import styles from "./RichEditor.module.css";

type Props = {
  name: string;
  label: string;
  defaultValue: string;
  /** Public URL of our image bucket; pasted images from elsewhere are dropped. */
  imageBase: string;
  error?: string;
};

/**
 * Writes like the page reads: the editing area uses the journal's own typography, and the toolbar
 * only offers formatting the page can show. The value posted with the form is Markdown, so stored
 * entries, the renderer and exports stay plain text.
 */
export function RichEditor({ name, label, defaultValue, imageBase, error }: Props) {
  const [markdown, setMarkdown] = useState(defaultValue);
  const [imageOpen, setImageOpen] = useState(false);
  const extensions = useMemo(() => editorExtensions(imageBase), [imageBase]);

  const editor = useEditor({
    extensions,
    content: defaultValue,
    contentType: "markdown",
    // Rendered on the client only; skipping the server pass avoids a hydration mismatch.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cx(prose.prose, styles.area),
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        ...(error ? { "aria-invalid": "true" } : {}),
      },
    },
    onUpdate: ({ editor: e }) => setMarkdown(e.getMarkdown()),
  });

  const words = markdown.trim() ? markdown.replace(/[#>*_\-[\]()!`]/g, " ").split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="cms-field">
      <span className="cms-legend">{label}</span>
      <div className={styles.frame} data-invalid={error ? "true" : undefined}>
        {editor ? <Toolbar editor={editor} imageOpen={imageOpen} onToggleImage={() => setImageOpen((open) => !open)} /> : <div className={styles.bar} aria-hidden="true" />}
        {imageOpen && (
          <div className={styles.imagePanel}>
            <ImageUpload
              label="Gambar untuk isi"
              askAlt
              onUploaded={(result, alt) => {
                editor?.chain().focus().setImage({ src: result.markdownUrl, alt: alt.replace(/[[\]]/g, "") }).run();
                setImageOpen(false);
              }}
            />
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
      <input type="hidden" name={name} value={markdown} />
      <p className="cms-hint">
        {words} kata. Ketik seperti biasa; tombol di atas untuk format. Tempelan dari situs lain hanya membawa teks dan format yang didukung.
      </p>
      {error && <p className="cms-error">{error}</p>}
    </div>
  );
}
