import type { ImageLoaderProps } from "next/image";

/**
 * Custom next/image loader.
 *
 * Vercel's free tier includes only 5,000 image "Transformations" per month,
 * and every unique (url, width, quality) combination that goes through
 * /_next/image counts as one. Almost all of this site's images are already
 * hosted on CDNs that can resize on the fly (Sanity, Squarespace), so we let
 * those CDNs do the resizing and skip Vercel's optimizer for them entirely.
 *
 * Local files in /public are served as-is (a custom loader disables
 * /_next/image), so keep those assets small.
 */

const SANITY_HOST = "cdn.sanity.io";
const SQUARESPACE_HOST = "images.squarespace-cdn.com";
const SQUARESPACE_WIDTHS = [100, 300, 500, 750, 1000, 1500, 2500];

export default function imageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  const q = quality || 75;

  // Local files in /public are static assets; serve them directly.
  if (src.startsWith("/")) return src;

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }

  if (url.hostname === SANITY_HOST) {
    // urlFor() bakes in w/h (and sometimes fit=crop). Rescale both so the
    // aspect ratio is preserved, and never ask for more than the source URL.
    const baseW = Number(url.searchParams.get("w"));
    const baseH = Number(url.searchParams.get("h"));
    const targetW = baseW > 0 ? Math.min(width, baseW) : width;

    url.searchParams.set("w", String(targetW));
    if (baseW > 0 && baseH > 0) {
      url.searchParams.set("h", String(Math.round((baseH * targetW) / baseW)));
    }
    url.searchParams.set("q", String(q));
    url.searchParams.set("auto", "format");
    return url.toString();
  }

  if (url.hostname === SQUARESPACE_HOST) {
    const bucket =
      SQUARESPACE_WIDTHS.find((w) => w >= width) ??
      SQUARESPACE_WIDTHS[SQUARESPACE_WIDTHS.length - 1];
    url.searchParams.set("format", `${bucket}w`);
    return url.toString();
  }

  // Anything else (e.g. YouTube thumbnails) is already a fixed-size image.
  return src;
}
