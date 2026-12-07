"use client";

import { useId, useRef, useState, useTransition } from "react";
import { uploadImage, type UploadResult } from "@/lib/cms/media-actions";
import { MAX_SOURCE_BYTES, formatBytes, prepareImage } from "./prepare-image";

type Props = {
  label: string;
  /** Called with the upload result once the file is stored. */
  onUploaded: (result: Extract<UploadResult, { ok: true }>, alt: string) => void;
  askAlt?: boolean;
};

export function ImageUpload({ label, onUploaded, askAlt }: Props) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function upload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setMessage("Pilih gambar dulu.");
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setMessage("File ini terlalu besar. Pilih foto di bawah 40 MB.");
      return;
    }
    startTransition(async () => {
      const prepared = await prepareImage(file);
      const data = new FormData();
      data.set("file", prepared.file);
      data.set("alt", alt);
      const result = await uploadImage(data);
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      const sizes = prepared.file === file ? formatBytes(file.size) : `${formatBytes(prepared.file.size)}, aslinya ${formatBytes(prepared.originalBytes)}`;
      setMessage(`Terunggah: ${result.width} × ${result.height}, ${sizes}.`);
      onUploaded(result, alt);
      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  return (
    <div className="cms-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" />
      {askAlt && (
        <>
          <label htmlFor={`${id}-alt`}>Keterangan gambar</label>
          <input id={`${id}-alt`} type="text" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Apa yang terlihat di gambar ini" />
        </>
      )}
      <div className="cms-actions">
        <button type="button" className="cms-btn quiet" onClick={upload} disabled={pending} aria-label={`Unggah: ${label}`}>
          {pending ? "Mengunggah..." : "Unggah"}
        </button>
        <span className="cms-hint" role="status">
          {message || "PNG, JPG, WebP, GIF, atau AVIF. Foto diperkecil otomatis dan data lokasinya dibuang. GIF maksimal 5 MB."}
        </span>
      </div>
    </div>
  );
}
