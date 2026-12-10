import { getBrowserClient } from "./supabase";

export const BUCKET = "media";
/** Supabase Free plan allows at most 50 MB per file (the bucket is configured with the same limit). */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const safeName = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").slice(-80) || "file";

/** Uploads a file to Supabase Storage (persistent cloud storage) and returns its public URL + path. */
export async function uploadFile(file: File, folder: string): Promise<{ url: string; path: string }> {
  const sb = getBrowserClient();
  if (!sb) throw new Error("Supabase is not configured.");
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`“${file.name}” is ${(file.size / 1048576).toFixed(1)} MB. The limit is 50 MB per file — please compress it first.`);
  }
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName(file.name)}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type || undefined });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function removeFile(path: string): Promise<void> {
  const sb = getBrowserClient();
  if (!sb || !path) return;
  const { error } = await sb.storage.from(BUCKET).remove([path]);
  if (error) throw new Error(error.message);
}

/** Best-effort: turn a public URL back into a storage path so old files can be cleaned up. */
export function pathFromUrl(url: string): string {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? "" : decodeURIComponent(url.slice(i + marker.length));
}
