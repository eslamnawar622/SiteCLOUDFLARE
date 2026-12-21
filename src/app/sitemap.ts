import { isPublishedProduct } from "@/lib/product-visibility";
import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/firestore/products";
import { portfolioList } from "@/lib/project-portfolio";
import { categoryPath, rooms, roomPath } from "@/lib/project-directory";
import { catalogDetailPath, catalogImages, siteUrl } from "@/lib/site-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, products] = await Promise.all([portfolioList(), getAllProducts()]);
  const pages = new Map<string, string[]>();
  for (const path of ["/", "/services", "/saudi-arabia", "/projects", "/products"]) {
    pages.set(path, []);
  }
  for (const project of projects) {
    if (!project.slug) continue;
    pages.set(categoryPath(project.category), []);
    const sections = rooms(project);
    pages.set(catalogDetailPath("projects", project.slug), sections.length ? sections.map(s=>new URL(s.images[0], siteUrl).href) : catalogImages(project));
    for (const section of sections) {
      pages.set(roomPath(project,section.name),catalogImages({mainImage:section.images[0],gallery:section.images}));
    }
  }
  for (const product of products) {
    if (product.slug && isPublishedProduct(product)) pages.set(catalogDetailPath("products", product.slug), catalogImages(product));
  }
  // Next inserts image URLs directly into XML.
  return Array.from(pages, ([path, images]) => ({
    url: new URL(path, siteUrl).href.replaceAll("&", "&amp;"),
    images: images.slice(0, 1000).map(src => src.replaceAll("&", "&amp;")),
  }));
}
