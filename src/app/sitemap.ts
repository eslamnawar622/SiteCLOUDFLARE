import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/firestore/products";
import { getAllProjects } from "@/lib/firestore/projects";
import { catalogDetailPath, siteUrl } from "@/lib/site-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, products] = await Promise.all([getAllProjects(), getAllProducts()]);
  const paths = new Set(["/", "/services", "/saudi-arabia", "/projects", "/products"]);

  for (const project of projects) {
    if (project.slug) paths.add(catalogDetailPath("projects", project.slug));
  }
  for (const product of products) {
    if (product.slug) paths.add(catalogDetailPath("products", product.slug));
  }
  return [...paths].map(path => ({ url: new URL(path, siteUrl).href }));
}
