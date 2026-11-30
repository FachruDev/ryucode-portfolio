"use client";

import { useRef, useState } from "react";
import { Markdown } from "@/components/journal/Markdown";
import { ImageUpload } from "./ImageUpload";

type Props = { name: string; defaultValue: string; error?: string };

export function BodyEditor({ name, defaultValue, error }: Props) {
  const [value, setValue] = useState(defaultValue);
  const [mode, setMode] = useState<"tulis" | "pratinjau">("tulis");
  const ref = useRef<HTMLTextAreaElement>(null);

  // Inserts at the cursor so an image lands where the writer was typing.
  function insert(text: string) {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    setValue(`${value.slice(0, start)}${text}${value.slice(end)}`);
    setMode("tulis");
  }

  return (
    <div className="cms-field">
      <div className="cms-head" style={{ margin: 0 }}>
        <label htmlFor="body">Isi catatan</label>
        <div className="cms-tabs" role="group" aria-label="Tampilan editor">
          <button type="button" className="cms-btn quiet" aria-pressed={mode === "tulis"} onClick={() => setMode("tulis")}>
            Tulis
          </button>
          <button type="button" className="cms-btn quiet" aria-pressed={mode === "pratinjau"} onClick={() => setMode("pratinjau")}>
            Pratinjau
          </button>
        </div>
      </div>
      <textarea
        ref={ref}
        id="body"
        name={name}
        className="cms-body"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={!!error}
        hidden={mode !== "tulis"}
      />
      {mode === "pratinjau" && (
        <div className="cms-rendered" aria-label="Pratinjau isi">
          {value.trim() ? <Markdown source={value} /> : <p className="cms-hint">Belum ada isi untuk dipratinjau.</p>}
        </div>
      )}
      <p className="cms-hint">
        Markdown: ## judul bagian, **tebal**, _miring_, &gt; kutipan besar, - daftar. HTML tidak ditampilkan.
      </p>
      {error && <p className="cms-error">{error}</p>}
      <ImageUpload label="Sisipkan gambar ke isi" askAlt onUploaded={(result, alt) => insert(`\n\n![${alt.replace(/[[\]]/g, "")}](${result.markdownUrl})\n\n`)} />
    </div>
  );
}
