/** Stable across Firebase Date values and their JSON-restored draft form. */
export function contentRevision(value: unknown): string {
  function canonical(item: unknown): unknown {
    if (item instanceof Date) return item.toISOString();
    if (Array.isArray(item)) return item.map(canonical);
    if (item && typeof item === 'object') {
      if ('toDate' in item && typeof item.toDate === 'function') return canonical(item.toDate());
      return Object.fromEntries(Object.entries(item).filter(([, value]) => value !== undefined)
        .sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => [key, canonical(value)]));
    }
    return item;
  }
  return JSON.stringify(canonical(value));
}

export function assertExpectedContent(actual: unknown, expected: unknown): void {
  if (expected !== undefined && contentRevision(actual) !== contentRevision(expected)) {
    throw new Error('البيانات اتغيرت من جلسة تانية. حدّث الصفحة وراجع النسخة الجديدة قبل الحفظ. الملفات المجهزة محفوظة.');
  }
}

/** Keep Firebase sentinel/Date instances intact; remove unsupported undefined
 * object fields rather than changing the caller's draft or sending them. */
export function sanitizeContent<T>(value: T): T {
  if (Array.isArray(value)) {
    if (value.some(item => item === undefined)) throw new Error('قائمة البيانات تحتوي قيمة غير صالحة');
    return value.map(item => sanitizeContent(item)) as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)
      .map(([key, item]) => [key, sanitizeContent(item)])) as T;
  }
  return value;
}
