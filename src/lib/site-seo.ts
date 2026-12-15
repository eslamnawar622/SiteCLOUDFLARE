export const siteUrl = "https://www.axisdesigns-studio.com";

export function catalogDetailPath(catalog: "projects" | "products", slug: string) {
  return `/${catalog}/${encodeURIComponent(slug)}`;
}
