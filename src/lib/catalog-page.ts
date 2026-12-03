/** Exact Firestore timestamp plus document id: millisecond Dates are not stable cursors. */
export interface CatalogCursor { seconds: number; nanoseconds: number; id: string }
export interface CatalogPage<T> {items: T[]; cursor: CatalogCursor | null; hasMore: boolean}
export const CATALOG_PAGE_SIZE = 24;

export function validateCatalogCursor(cursor: CatalogCursor | null | undefined): CatalogCursor | null {
  if (cursor == null) return null;
  if (!Number.isSafeInteger(cursor.seconds) || cursor.seconds < -62135596800 || cursor.seconds > 253402300799 ||
      !Number.isInteger(cursor.nanoseconds) || cursor.nanoseconds < 0 || cursor.nanoseconds >= 1e9 ||
      typeof cursor.id !== "string" || !cursor.id || cursor.id.includes("/") || cursor.id === "." || cursor.id === ".." ||
      new TextEncoder().encode(cursor.id).length > 1500) {
    throw new Error("تعذر متابعة القائمة من هذا الموضع. حدّث الصفحة وحاول مرة أخرى.");
  }
  return cursor;
}

export function buildCatalogPage<T>(documents: Array<{item: T; cursor: CatalogCursor}>, size = CATALOG_PAGE_SIZE): CatalogPage<T> {
  if (!Number.isInteger(size) || size < 1 || size > CATALOG_PAGE_SIZE) throw new Error("Invalid catalog page size");
  const visible = documents.slice(0, size);
  const cursor = visible.length ? validateCatalogCursor(visible[visible.length - 1].cursor) : null;
  return {items: visible.map(document => document.item), cursor, hasMore: documents.length > size};
}

/** Keep already visible cards in place when another page overlaps after a concurrent edit. */
export function mergeCatalogItems<T extends {id: string}>(existing: T[], incoming: T[]): T[] {
  const ids = new Set(existing.map(item => item.id));
  const result = [...existing];
  for (const item of incoming) {
    if (ids.has(item.id)) continue;
    ids.add(item.id); result.push(item);
  }
  return result;
}

export function assertCatalogRequestActive(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("توقفت متابعة القائمة", "AbortError");
}
