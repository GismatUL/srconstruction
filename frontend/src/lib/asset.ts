/**
 * Prefixes a public file path with the site's base path.
 * Needed on GitHub Pages (served from /srconstruction), where next/image runs unoptimized
 * and plain <img>/fetch/SVG URLs are not rewritten automatically.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string) {
  return `${BASE_PATH}${path}`;
}
