/**
 * Facades, floor plans and apartment plans are served from the existing SR media server
 * (the current srdevelopment.az site). Point NEXT_PUBLIC_MEDIA_URL at your own CDN/storage
 * when the files move — the paths stay the same.
 */
export const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL ?? "https://srdevelopment.az";

export function media(path: string | null | undefined) {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${MEDIA_URL}${path}`;
}
