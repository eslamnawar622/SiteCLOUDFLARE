import type { Metadata } from "next";
import { catalogImages } from "./site-seo";

export function searchPreview(
  path: string,
  title: string,
  description: string,
  cover: string,
  alt: string,
  locale = "ar_EG",
): Metadata {
  const image = catalogImages({ mainImage: cover })[0];
  const fullTitle = title.includes("Axis Design Studio") ? title : title + " | Axis Design Studio";
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle, description, url: path, siteName: "Axis Design Studio", locale,
      type: "website",
      images: image ? [{ url: image, alt }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: fullTitle, description, images: image ? [{ url: image, alt }] : undefined,
    },
  };
}

export function projectSearchTitle(title: string, location: string) {
  const name = title.trim()
    .replace(/^تصميم داخلي فيلا$/, "تصميم داخلي لفيلا")
    .replace(/^تصميم داخلي مطعم$/, "تصميم داخلي لمطعم")
    .replace(/^مكتب اداري$/, "تصميم مكتب إداري");
  const place = location?.trim().replace("السعوديه", "السعودية").replace("مكه المكرمه", "مكة المكرمة");
  if (!place || name.includes(place)) return name;
  const city = place.match(/^السعودية\s*[-–]\s*(.+)$/)?.[1];
  if (city) return name.includes(city) ? name : `${name} في ${city}`;
  return `${name} – ${place}`;
}
