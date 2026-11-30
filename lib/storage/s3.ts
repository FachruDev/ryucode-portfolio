import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

let client: S3Client | null = null;

function s3() {
  client ??= new S3Client({
    region: required("AWS_REGION"),
    endpoint: required("AWS_ENDPOINT_URL_S3"),
    credentials: { accessKeyId: required("AWS_ACCESS_KEY_ID"), secretAccessKey: required("AWS_SECRET_ACCESS_KEY") },
    forcePathStyle: true,
  });
  return client;
}

export function bucketName() {
  return process.env.STORAGE_BUCKET || "assets-public";
}

/** Public objects are served from `<endpoint>/<bucket>/<key>` (Neon public_read bucket). */
export function publicBaseUrl() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/+$/, "") ?? "";
  return `${endpoint}/${bucketName()}`;
}

export async function putPublicObject(key: string, body: Uint8Array, contentType: string) {
  await s3().send(
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${publicBaseUrl()}/${key}`;
}

export async function deletePublicObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucketName(), Key: key }));
}
