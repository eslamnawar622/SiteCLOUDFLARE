import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/firestore/products";
import { getAllProjects } from "@/lib/firestore/projects";
import { catalogDetailPath, catalogImages, siteUrl } from "@/lib/site-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, products] = await Promise.all([getAllProjects(), getAllProducts()]);
  const pages = new Map<string, string[]>();
  for (const path of ["/", "/services", "/saudi-arabia", "/projects", "/products"]) {
    pages.set(path, []);
  }
  for (const project of projects) {
    if (project.slug) pages.set(catalogDetailPath("projects", project.slug), catalogImages(project));
  }
  for (const product of products) {
    if (product.slug) pages.set(catalogDetailPath("products", product.slug), catalogImages(product));
  }
  // Next inserts image URLs directly into XML.
  return Array.from(pages, ([path, images]) => ({
    url: new URL(path, siteUrl).href.replaceAll("&", "&amp;"),
    images: images.slice(0, 1000).map(src => src.replaceAll("&", "&amp;")),
  }));
}
