import type {HeroButton} from '@/lib/firestore/settings';

export const HERO_BUTTONS_JSON_CHARS = 30_000;
export const HERO_BUTTON_COUNT = 8;
const keys = ['id', 'text', 'link', 'linkType', 'style'];
function text(value: unknown, maximum: number): value is string { return typeof value === 'string' && value.length <= maximum; }
export function safeHeroLink(value: unknown): value is string {
  if (!text(value, 2300) || !value || value.trim() !== value || /[\x00-\x1f\x7f\\]/.test(value)) return false;
  let decoded: string;
  try { decoded = decodeURIComponent(value); } catch { return false; }
  if (/[\x00-\x1f\x7f\\]/.test(decoded)) return false;
  if (value.startsWith('/')) return !value.startsWith('//') && !decoded.startsWith('//');
  if (value.startsWith('#')) return !/\s/.test(value);
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return /^https?:\/\//i.test(value) && !!url.hostname && !url.username && !url.password;
    if (url.protocol === 'mailto:') {
      const address = decodeURIComponent(url.pathname);
      return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(address) && !/[\x00-\x1f\x7f\\]/.test(address) && !url.hash;
    }
    if (url.protocol === 'tel:') return /^tel:\+?[0-9][0-9 ().-]*(?:;ext=[0-9]+)?$/i.test(value);
    return false;
  } catch { return false; }
}
function parseButton(value: unknown): HeroButton | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const button = value as Record<string, unknown>;
  if (Object.keys(button).length !== keys.length || !keys.every(key => Object.hasOwn(button, key))) return null;
  if (!text(button.id, 128) || !text(button.text, 240) || !safeHeroLink(button.link) || !text(button.linkType, 80) || (button.style !== 'primary' && button.style !== 'secondary')) return null;
  return {id: button.id, text: button.text, link: button.link, linkType: button.linkType, style: button.style};
}
export function parseHeroButtons(value: unknown): HeroButton[] | null {
  if (!Array.isArray(value) || value.length > HERO_BUTTON_COUNT) return null;
  const buttons: HeroButton[] = [];
  for (const item of value) {
    const button = parseButton(item);
    if (!button) return null; // Never drop/reorder an invalid middle entry.
    buttons.push(button);
  }
  return buttons;
}
export function readHeroButtons(data: Record<string, unknown>): HeroButton[] | undefined {
  if (Object.hasOwn(data, 'heroButtonsJson')) {
    const serialized = data.heroButtonsJson;
    if (typeof serialized !== 'string' || serialized.length > HERO_BUTTONS_JSON_CHARS) return [];
    try { return parseHeroButtons(JSON.parse(serialized)) ?? []; } catch { return []; }
  }
  return Object.hasOwn(data, 'heroButtons') ? parseHeroButtons(data.heroButtons) ?? [] : undefined;
}
export function decodeHeroButtonsFields<T extends Record<string, unknown>>(data: T): T {
  const result: Record<string, unknown> = {...data};
  delete result.heroButtonsJson;
  const buttons = readHeroButtons(data);
  if (buttons === undefined) delete result.heroButtons; else result.heroButtons = buttons;
  return result as T;
}
export function encodeHeroButtonsFields<T extends object>(data: T): Record<string, unknown> {
  const source = data as Record<string, unknown>;
  const result = {...source}; delete result.heroButtons; delete result.heroButtonsJson;
  if (source.heroButtons === undefined) return result;
  const buttons = parseHeroButtons(source.heroButtons);
  if (!buttons) throw new Error('بيانات أزرار الواجهة غير صالحة. راجع النصوص والروابط قبل الحفظ.');
  const serialized = JSON.stringify(buttons);
  if (serialized.length > HERO_BUTTONS_JSON_CHARS) throw new Error('بيانات أزرار الواجهة أكبر من المسموح');
  return {...result, heroButtonsJson: serialized};
}
