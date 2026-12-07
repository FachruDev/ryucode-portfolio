/** Longest side kept. The widest slot on the site is the entry hero, about 720 CSS px, so 2000 covers 2x screens. */
const MAX_SIDE = 2000;
/** Originals above this are refused before decoding; a phone photo is well under it. */
export const MAX_SOURCE_BYTES = 40 * 1024 * 1024;

export type Prepared = { file: File; resized: boolean; originalBytes: number };

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Shrinks a photo to MAX_SIDE and re-encodes it as WebP in the browser before upload. Re-encoding
 * also drops EXIF, so a phone's GPS position never reaches the public bucket. GIFs pass through
 * untouched (re-encoding would drop the animation), as does anything the browser cannot decode;
 * the server still checks those.
 */
export async function prepareImage(file: File): Promise<Prepared> {
  const untouched = { file, resized: false, originalBytes: file.size };
  if (file.type === "image/gif" || typeof createImageBitmap !== "function") return untouched;

  let bitmap: ImageBitmap;
  try {
    // "from-image" applies the EXIF rotation before the metadata is thrown away.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return untouched;
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return untouched;
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // Screenshots and drawings (PNG) keep more detail; photos compress harder.
  const blob = await encode(canvas, "image/webp", file.type === "image/png" ? 0.92 : 0.82);
  // A browser without a WebP encoder hands back PNG instead; then the original is the better upload.
  if (!blob || blob.type !== "image/webp") return untouched;

  const name = file.name.replace(/\.[^.]*$/, "") || "gambar";
  return { file: new File([blob], `${name}.webp`, { type: "image/webp" }), resized: scale < 1, originalBytes: file.size };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}
