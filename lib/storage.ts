import { createClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

const ALLOWED_AUDIO_TYPES = ["audio/webm", "audio/mp3", "audio/mpeg", "audio/wav"];

export function validateFileSize(size: number): boolean {
  return size <= MAX_FILE_SIZE;
}

export function validateImageType(mimeType: string): boolean {
  return ALLOWED_IMAGE_TYPES.includes(mimeType);
}

export function validateAudioType(mimeType: string): boolean {
  return ALLOWED_AUDIO_TYPES.includes(mimeType);
}

export async function uploadFile(
  bucket: string,
  path: string,
  file: File
): Promise<{ path: string; error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    return { path: "", error: error.message };
  }

  return { path, error: null };
}

export async function deleteFile(
  bucket: string,
  paths: string[]
): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.storage.from(bucket).remove(paths);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn = 3600
): Promise<{ url: string | null; error: string | null }> {
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (error) {
    return { url: null, error: error.message };
  }

  return { url: data.signedUrl, error: null };
}

export function buildStoragePath(userId: string, fileName: string): string {
  const timestamp = Date.now();
  const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${userId}/${timestamp}_${sanitized}`;
}

/**
 * Parse a Supabase storage signed URL and extract bucket + path.
 * Returns null if the URL is not a Supabase storage signed URL.
 */
function parseSupabaseStorageUrl(url: string): { bucket: string; path: string } | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return null;

  const storagePrefix = `${supabaseUrl}/storage/v1/object/sign/`;
  if (!url.startsWith(storagePrefix)) return null;

  const remainder = url.slice(storagePrefix.length);
  const queryIndex = remainder.indexOf('?');
  const pathPart = queryIndex >= 0 ? remainder.slice(0, queryIndex) : remainder;

  const slashIndex = pathPart.indexOf('/');
  if (slashIndex < 0) return null;

  const bucket = pathPart.slice(0, slashIndex);
  const path = decodeURIComponent(pathPart.slice(slashIndex + 1));

  return { bucket, path };
}

/**
 * Resolve an image URL to a fresh signed URL if it is a Supabase storage URL.
 * Non-Supabase URLs are returned unchanged.
 */
export async function resolveImageUrl(url: string): Promise<string> {
  const parsed = parseSupabaseStorageUrl(url);
  if (!parsed) return url;

  const { url: freshUrl, error } = await getSignedUrl(parsed.bucket, parsed.path);
  if (error || !freshUrl) return url;

  return freshUrl;
}

/**
 * Resolve an array of image URLs to fresh signed URLs where applicable.
 */
export async function resolveImageUrls(urls: string[]): Promise<string[]> {
  return Promise.all(urls.map(resolveImageUrl));
}
