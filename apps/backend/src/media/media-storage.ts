import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

/**
 * Storage for uploaded media.
 *
 * - On Vercel (BLOB_READ_WRITE_TOKEN set): files go to Vercel Blob, because a
 *   function's filesystem is temporary. The storageKey is the blob's URL.
 * - Otherwise: files are written under UPLOAD_DIR (default ./uploads next to
 *   the API) and served at /uploads/... by the API itself (see main.ts).
 */
export function useBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export const UPLOAD_ROUTE = "/uploads/";

export function uploadDir(): string {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
}

/** Public base URL of this API, used to build absolute file URLs. */
function publicBase(): string {
  return (process.env.API_PUBLIC_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");
}

export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function saveFile(buffer: Buffer, mimeType: string) {
  const ext = ALLOWED_TYPES[mimeType];
  const now = new Date();
  const dir = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const filename = `${randomUUID()}.${ext}`;
  if (useBlobStorage()) {
    const blob = await put(`uploads/${dir}/${filename}`, buffer, {
      access: "public",
      contentType: mimeType,
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return { storageKey: blob.url, filename, url: blob.url };
  }
  const storageKey = `${dir}/${filename}`;
  await mkdir(path.join(uploadDir(), dir), { recursive: true });
  await writeFile(path.join(uploadDir(), storageKey), buffer);
  return { storageKey, filename, url: `${publicBase()}${UPLOAD_ROUTE}${storageKey}` };
}

export async function deleteFile(storageKey: string) {
  // Blob uploads store their full URL as the key.
  if (/^https?:\/\//.test(storageKey)) {
    if (useBlobStorage()) await del(storageKey).catch(() => undefined);
    return;
  }
  // Only ever delete inside the upload folder.
  const target = path.resolve(uploadDir(), storageKey);
  if (!target.startsWith(uploadDir() + path.sep)) return;
  await unlink(target).catch(() => undefined);
}

/**
 * Reads the pixel size from the file header (JPEG, PNG, GIF, WebP), so the
 * website can reserve the right space for images. Returns nulls if unknown.
 */
export function imageSize(buf: Buffer): { width: number | null; height: number | null } {
  const none = { width: null, height: null };
  try {
    // PNG
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // GIF
    if (buf.length > 10 && buf.toString("ascii", 0, 3) === "GIF") {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    // WebP
    if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") {
        const b = buf.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
      if (chunk === "VP8X") return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
    }
    // JPEG: walk the segments to the start-of-frame marker.
    if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1]!;
        if (marker === 0xff) { i++; continue; }
        const len = buf.readUInt16BE(i + 2);
        const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (isSof) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
        i += 2 + len;
      }
    }
  } catch {
    return none;
  }
  return none;
}

/** Checks the file's first bytes really are the image type it claims to be. */
export function looksLike(buf: Buffer, mimeType: string): boolean {
  switch (mimeType) {
    case "image/jpeg": return buf[0] === 0xff && buf[1] === 0xd8;
    case "image/png": return buf.length > 4 && buf.readUInt32BE(0) === 0x89504e47;
    case "image/gif": return buf.toString("ascii", 0, 3) === "GIF";
    case "image/webp": return buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
    case "image/avif": return buf.toString("ascii", 4, 8) === "ftyp";
    default: return false;
  }
}
