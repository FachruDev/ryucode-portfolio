// Puts the CC0 placeholder photos in scripts/seed/images.json on the starter entries and the
// portrait, so the site can be checked with real photos before the owner uploads their own.
// Re-running is safe: each photo keeps the same storage key and media id.
// Usage: bun run db:seed-images [-- --yes]
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { imageSize } from "image-size";
import { entries, media, siteSettings } from "../lib/db/schema";
import { confirmTarget, db } from "./db";

type Seed = { target: string; src: string; page: string; creator: string; license: string; alt: string; color?: string };

const MAX_BYTES = 5 * 1024 * 1024;
const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
// The manifest is our own file, but the bytes come from the internet: only these hosts are fetched.
const HOSTS = new Set(["cdn.stocksnap.io"]);

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

const bucket = process.env.STORAGE_BUCKET || "assets-public";
const endpoint = env("AWS_ENDPOINT_URL_S3").replace(/\/+$/, "");
const s3 = new S3Client({
  region: env("AWS_REGION"),
  endpoint,
  credentials: { accessKeyId: env("AWS_ACCESS_KEY_ID"), secretAccessKey: env("AWS_SECRET_ACCESS_KEY") },
  forcePathStyle: true,
});

async function download(src: string) {
  const url = new URL(src);
  if (url.protocol !== "https:" || !HOSTS.has(url.hostname)) throw new Error(`${src}: host not allowed`);
  const response = await fetch(url, { redirect: "error" });
  if (!response.ok) throw new Error(`${src}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > MAX_BYTES) throw new Error(`${src}: larger than 5 MB`);
  const size = imageSize(bytes);
  const mime = size.type ? MIME[size.type] : undefined;
  if (!mime || !size.width || !size.height) throw new Error(`${src}: not a JPG, PNG or WebP image`);
  return { bytes, mime, ext: size.type!, width: size.width, height: size.height };
}

async function main() {
  const seeds = JSON.parse(await readFile(path.join(process.cwd(), "scripts", "seed", "images.json"), "utf8")) as Seed[];
  confirmTarget(`Uploading ${seeds.length} CC0 placeholder photos to bucket "${bucket}" and attaching them.`);

  for (const seed of seeds) {
    const image = await download(seed.src);
    const name = path.basename(new URL(seed.src).pathname, path.extname(new URL(seed.src).pathname)).toLowerCase();
    const key = `seed/${name}.${image.ext}`;
    await s3.send(
      new PutObjectCommand({ Bucket: bucket, Key: key, Body: image.bytes, ContentType: image.mime, CacheControl: "public, max-age=31536000, immutable" }),
    );
    const url = `${endpoint}/${bucket}/${key}`;
    const alt = `${seed.alt}. Foto: ${seed.creator}, ${seed.license} (${seed.page})`.slice(0, 200);
    await db
      .insert(media)
      .values({ id: `seed-${name}`, key, url, alt, contentType: image.mime, size: image.bytes.length, width: image.width, height: image.height })
      .onConflictDoUpdate({ target: media.id, set: { url, alt, size: image.bytes.length, width: image.width, height: image.height } });

    if (seed.target === "portrait") {
      await db
        .update(siteSettings)
        .set({ portraitImage: url, ...(seed.color && { portraitColor: seed.color }), updatedAt: new Date() })
        .where(eq(siteSettings.id, "site"));
    } else if (seed.target.startsWith("entry:")) {
      const slug = seed.target.slice("entry:".length);
      const updated = await db
        .update(entries)
        .set({ coverImage: url, ...(seed.color && { color: seed.color }), updatedAt: new Date() })
        .where(eq(entries.slug, slug))
        .returning({ id: entries.id });
      if (updated.length === 0) console.warn(`  no entry with slug "${slug}", photo uploaded but not attached`);
    }
    console.log(`  ${seed.target} <- ${key} (${image.width}x${image.height})`);
  }
  console.log("Done. Restart `bun run dev` (or redeploy) so cached pages read the new rows.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
