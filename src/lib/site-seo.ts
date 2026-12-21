import { displayImage } from "./image-delivery";
export const siteUrl = "https://www.axisdesigns-studio.com";

export function catalogDetailPath(catalog: "projects" | "products", slug: string) {
  return `/${catalog}/${encodeURIComponent(slug)}`;
}

export function catalogImages(item: { mainImage: string; gallery?: string[] }) {
  const images = new Set<string>();
  for (const src of [item.mainImage, ...(item.gallery || [])]) {
    if (!src || !URL.canParse(src, siteUrl)) continue;
    const url = new URL(displayImage(src), siteUrl);
    if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash) {
      images.add(url.href);
    }
  }
  return [...images];
}

export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
