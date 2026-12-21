import manifest from "./legacy-images.json";
import { publicMediaUrl } from "./optimized-media";

const origin = "https://media.axisdesigns-studio.com";
const originals = "https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev";
const index: Record<string, (number | string)[][]> = manifest;

// Match the immutable original URL, never the record position or a replacement with a similar name.
export function legacyVariants(src: string) {
  if (!src || /[?#]/.test(src)) return [];
  const key = src.startsWith(origin + "/") ? originals + src.slice(origin.length) : src;
  const rows = Object.hasOwn(index, key) ? index[key] : undefined;
  return (rows ?? []).map(([width, id]) => ({
    width: Number(width), url: origin + "/media/legacy/" + id + ".webp",
  }));
}

export function displayImage(src: string) {
  return legacyVariants(src).at(-1)?.url ?? publicMediaUrl(src);
}
