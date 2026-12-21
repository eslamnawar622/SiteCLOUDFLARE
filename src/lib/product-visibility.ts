// These two old catalog entries stay editable and recoverable in the CMS.
const archived = new Set(["product-mrh1imdz", "product-mrh1zg6a"]);
export function isPublishedProduct(product: {slug: string}) {
  return !archived.has(product.slug);
}
