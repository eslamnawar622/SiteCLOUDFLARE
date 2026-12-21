import { models, reclinerSlug } from "@/lib/recliner";
import type { Project } from "@/types/project";
import type { Product } from "@/types/product";
import { catalogDetailPath, catalogImages, jsonLd, siteUrl } from "@/lib/site-seo";

export default function CatalogSchema({ item }: { item: Product | Project }) {
  const product = "price" in item;
  const catalog = product ? "products" : "projects";
  const url = siteUrl + catalogDetailPath(catalog, item.slug);
  const name = (product ? item.name : item.title).trim();
  const organization = { "@id": siteUrl + "/#organization", "@type": "Organization", name: "Axis Design Studio" };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": url + "#item",
        name,
        url,
        image: catalogImages(item),
        description: item.description?.trim() || item.shortDescription?.trim() || undefined,
        ...(product ? {
          "@type": "Product",
          category: item.category || undefined,
          offers: item.slug === reclinerSlug ? models(item.price).map(model => ({
            "@type": "Offer", name: model.name, url, price: model.price, priceCurrency: "SAR", seller: organization,
          })) : Number.isFinite(item.price) && item.price >= 0 ? {
            "@type": "Offer", url, price: item.price, priceCurrency: "SAR", seller: organization,
          } : undefined,
        } : {
          "@type": "CreativeWork",
          creator: organization,
          contentLocation: item.location ? { "@type": "Place", name: item.location } : undefined,
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: siteUrl + "/" },
          { "@type": "ListItem", position: 2, name: product ? "المنتجات" : "المشاريع", item: siteUrl + "/" + catalog },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export function CatalogListSchema({ kind, items }: {
  kind: "projects" | "products";
  items: (Product | Project)[];
}) {
  if (!items.length) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: kind === "projects" ? "المشاريع" : "المنتجات",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: "name" in item ? item.name : item.title,
      url: siteUrl + catalogDetailPath(kind, item.slug),
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
