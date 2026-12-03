import type {MediaResult, MediaVariant, VariantRole} from '@/lib/media/types';

// This codec bounds and validates public presentation metadata. It does not
// establish processing readiness or authorize a CMS write; those are separate
// authenticated pipeline and Firestore-rule boundaries.
const DEFAULT_MEDIA_BASE = 'https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev';
export const PREPARED_MEDIA_ITEM_CHARS = 12_000;
export const PREPARED_MEDIA_TOTAL_BYTES = 200_000;
export const PREPARED_MEDIA_GALLERY_COUNT = 20;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const mediaKeys = ['assetId', 'url', 'key', 'variants', 'posterUrlDesktop', 'posterKeyDesktop', 'posterUrlMobile', 'posterKeyMobile'];
const variantKeys = ['url', 'key', 'width', 'height', 'format', 'bytes', 'role', 'sha256'];
const singleFields = ['logoMedia', 'heroDesktopMedia', 'heroMobileMedia', 'imageMedia', 'videoMedia'] as const;
export type PreparedSingleField = typeof singleFields[number];
export type PreparedField = PreparedSingleField | 'galleryMedia';

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function onlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every(key => keys.includes(key));
}
function integer(value: unknown, maximum: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= maximum;
}
function byteLength(value: string): number { return new TextEncoder().encode(value).byteLength; }
export function configuredPreparedMediaBase(): string | null {
  try {
    const value = process.env.NEXT_PUBLIC_MEDIA_BASE_URL || DEFAULT_MEDIA_BASE;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch { return null; }
}
function validReference(url: unknown, key: unknown, assetId: string, role: VariantRole, format: string, base: string): url is string {
  if (typeof url !== 'string' || typeof key !== 'string' || url.length > 2048 || key.length > 256 || url !== `${base}/${key}`) return false;
  const prefix = `media/v1/${assetId}/`;
  if (!key.startsWith(prefix)) return false;
  const file = key.slice(prefix.length);
  if (role === 'image') return format === 'webp' && /^image-(480|960|1600|2400)\.webp$/.test(file);
  if (role === 'fallback') return ['jpg', 'png'].includes(format) && file === `fallback.${format}`;
  if (role === 'mobile' || role === 'desktop') return format === 'mp4' && file === `${role}.mp4`;
  if (role === 'posterDesktop' || role === 'posterMobile') return format === 'jpg' && file === `${role}.jpg`;
  return false;
}
function parseVariant(value: unknown, assetId: string, base: string): MediaVariant | null {
  if (!object(value) || !onlyKeys(value, variantKeys) || typeof value.role !== 'string' || typeof value.format !== 'string') return null;
  const role = value.role as VariantRole;
  if (!validReference(value.url, value.key, assetId, role, value.format, base) || !integer(value.width, 16000) || !integer(value.height, 16000) || value.width * value.height > 60_000_000 || !integer(value.bytes, 100_000_000)) return null;
  if (value.sha256 !== undefined && (typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(value.sha256))) return null;
  return {url: value.url, key: value.key as string, width: value.width, height: value.height, bytes: value.bytes, format: value.format, role, ...(typeof value.sha256 === 'string' ? {sha256: value.sha256} : {})};
}
export function parsePreparedMedia(value: unknown): MediaResult | null {
  const base = configuredPreparedMediaBase();
  if (!base || !object(value) || !onlyKeys(value, mediaKeys) || typeof value.assetId !== 'string' || !UUID.test(value.assetId) || !Array.isArray(value.variants) || value.variants.length < 1 || value.variants.length > 5) return null;
  const variants: MediaVariant[] = [];
  for (const raw of value.variants) {
    const variant = parseVariant(raw, value.assetId, base);
    if (!variant || variants.some(existing => existing.key === variant.key)) return null;
    variants.push(variant);
  }
  const main = variants.find(variant => variant.key === value.key && variant.url === value.url);
  if (!main || !['image', 'desktop'].includes(main.role)) return null;
  if (main.role === 'image' && variants.some(variant => !['image', 'fallback'].includes(variant.role))) return null;
  if (main.role === 'desktop' && variants.some(variant => !['mobile', 'desktop', 'posterDesktop', 'posterMobile'].includes(variant.role))) return null;
  if (variants.some((variant,index) => variant.role !== 'image' && variants.findIndex(other => other.role === variant.role) !== index)) return null;
  const result: MediaResult = {assetId: value.assetId, url: main.url, key: main.key, variants};
  for (const [urlField, keyField, role] of [
    ['posterUrlDesktop', 'posterKeyDesktop', 'posterDesktop'],
    ['posterUrlMobile', 'posterKeyMobile', 'posterMobile'],
  ] as const) {
    if (value[urlField] === undefined && value[keyField] === undefined) continue;
    const poster = variants.find(variant => variant.role === role && variant.url === value[urlField] && variant.key === value[keyField]);
    if (!poster) return null;
    result[urlField] = poster.url; result[keyField] = poster.key;
  }
  try { if (JSON.stringify(result).length > PREPARED_MEDIA_ITEM_CHARS) return null; }
  catch { return null; }
  return result;
}
function decodedSingle(raw: unknown): MediaResult | null {
  if (typeof raw !== 'string' || raw.length > PREPARED_MEDIA_ITEM_CHARS) return null;
  try { return parsePreparedMedia(JSON.parse(raw)); } catch { return null; }
}
export function readPreparedMedia(data: Record<string, unknown>, field: PreparedSingleField): MediaResult | null | undefined {
  if (Object.hasOwn(data, `${field}Json`)) return decodedSingle(data[`${field}Json`]);
  if (!Object.hasOwn(data, field)) return undefined;
  return parsePreparedMedia(data[field]);
}
export function readGalleryMedia(data: Record<string, unknown>): MediaResult[] {
  const serialized = Object.hasOwn(data, 'galleryMediaJson');
  const raw = serialized ? data.galleryMediaJson : data.galleryMedia;
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > PREPARED_MEDIA_GALLERY_COUNT) return [];
  let total = 0; const result: MediaResult[] = [];
  for (const entry of raw) {
    if (serialized && (typeof entry !== 'string' || entry.length > PREPARED_MEDIA_ITEM_CHARS)) return [];
    const value = serialized ? decodedSingle(entry) : parsePreparedMedia(entry);
    if (!value) return []; // Reject the whole malformed array; never shift slots.
    const text = serialized ? entry as string : JSON.stringify(value);
    total += byteLength(text);
    if (total > PREPARED_MEDIA_TOTAL_BYTES) return [];
    result.push(value);
  }
  return result;
}
export function decodePreparedFields<T extends Record<string, unknown>>(data: T, fields: readonly PreparedField[]): T {
  const result: Record<string, unknown> = {...data};
  for (const field of fields) {
    delete result[`${field}Json`];
    if (field === 'galleryMedia') result.galleryMedia = readGalleryMedia(data);
    else {
      const value = readPreparedMedia(data, field);
      if (value === undefined) delete result[field]; else result[field] = value;
    }
  }
  return result as T;
}
export function encodePreparedFields<T extends object>(data: T, fields: readonly PreparedField[]): Record<string, unknown> {
  const source = data as Record<string, unknown>;
  const result: Record<string, unknown> = {...source};
  let total = 0;
  for (const field of fields) {
    delete result[field]; delete result[`${field}Json`];
    const value = source[field];
    if (value === undefined) continue;
    if (field === 'galleryMedia') {
      if (!Array.isArray(value) || value.length > PREPARED_MEDIA_GALLERY_COUNT) throw new Error('عدد ملفات المعرض غير صالح');
      const encoded: string[] = [];
      for (const entry of value) {
        const parsed = parsePreparedMedia(entry);
        if (!parsed) throw new Error('بيانات الملف المجهز غير صالحة، أعد تحميل الصفحة');
        const text = JSON.stringify(parsed); total += byteLength(text); encoded.push(text);
      }
      result.galleryMediaJson = encoded;
    } else {
      const parsed = value === null ? null : parsePreparedMedia(value);
      if (value !== null && !parsed) throw new Error('بيانات الملف المجهز غير صالحة، أعد تحميل الصفحة');
      const text = JSON.stringify(parsed); total += byteLength(text); result[`${field}Json`] = text;
    }
    if (total > PREPARED_MEDIA_TOTAL_BYTES) throw new Error('بيانات الملفات المجهزة أكبر من المسموح');
  }
  return result;
}
