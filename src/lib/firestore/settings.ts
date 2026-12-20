import { refreshHomeAfterSave } from "@/lib/refresh-home";
import { assertExpectedContent, sanitizeContent } from "@/lib/content-revision";
import { decodePreparedFields, encodePreparedFields } from "@/lib/prepared-media-storage";
import { decodeHeroButtonsFields, encodeHeroButtonsFields } from "@/lib/hero-buttons-storage";
import type { PreparedMedia } from "@/lib/media-upload-client";

import { doc, getDoc, setDoc, onSnapshot, runTransaction } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface HeroButton {
  id: string;
  text: string;
  link: string;
  linkType: string;
  style: "primary" | "secondary";
}

export interface SettingsData {
  // 📱 واتساب
  whatsappNumber: string;
  whatsappMessage?: string;
  // 🔍 عدسة التكبير
  magnifierSize?: number;
  magnifierZoom?: number;
  // 🖼️ اللوجو
  logoMedia?: PreparedMedia | null;
  heroDesktopMedia?: PreparedMedia | null;
  heroMobileMedia?: PreparedMedia | null;
  logoUrl?: string;
  logoKey?: string;
  logoHeight?: number;
  // 📝 نص الهيرو
  heroTitle?: string;
  heroSubtitle?: string;
  heroDescription?: string;
  heroOfferBadgeText?: string;
  heroButtons?: HeroButton[];
  // 🎬 فيديو الهيرو - لابتوب
  heroDesktopVideoUrl?: string;
  heroDesktopVideoKey?: string;
  heroDesktopPosterUrl?: string;
  heroDesktopPosterKey?: string;
  heroDesktopAccount?: string;
  // 🎬 فيديو الهيرو - موبايل
  heroMobileVideoUrl?: string;
  heroMobileVideoKey?: string;
  heroMobilePosterUrl?: string;
  heroMobilePosterKey?: string;
  heroMobileAccount?: string;
  // 🛍️ سكشن المنتجات في الصفحة الرئيسية
  showProductsSection?: boolean;
  productsSectionLabel?: string;
  productsSectionTitle?: string;
  productsSectionLabelSize?: number;
  productsSectionTitleSize?: number;
  // 🏗️ سكشن المشاريع في الصفحة الرئيسية
  projectsSectionLabel?: string;
  projectsSectionTitle?: string;
  projectsSectionLabelSize?: number;
  projectsSectionTitleSize?: number;
  // 🎁 سكشن العروض في الصفحة الرئيسية
  offersSectionLabel?: string;
  offersSectionTitle?: string;
  offersSectionLabelSize?: number;
  offersSectionTitleSize?: number;
  updatedAt?: number;
}

const SETTINGS_DOC_REF = doc(db, "settings", "appSettings");
const PREPARED_SETTINGS_FIELDS = ['logoMedia', 'heroDesktopMedia', 'heroMobileMedia'] as const;
function decodeSettings(data: Record<string, unknown>): SettingsData {
  return decodeHeroButtonsFields(decodePreparedFields(data, PREPARED_SETTINGS_FIELDS)) as unknown as SettingsData;
}

export async function getSettings(): Promise<SettingsData | null> {
  const snap = await getDoc(SETTINGS_DOC_REF);
  if (!snap.exists()) return null;
  return decodeSettings(snap.data());
}

export async function updateSettings(data: Partial<SettingsData>, expectedBase?: SettingsData | null): Promise<SettingsData> {
  const saved = await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(SETTINGS_DOC_REF);
    assertExpectedContent(snapshot.exists() ? decodeSettings(snapshot.data()) : null, expectedBase);
    const update = sanitizeContent({ ...encodeHeroButtonsFields(encodePreparedFields(data, PREPARED_SETTINGS_FIELDS)), updatedAt: Date.now() });
    transaction.set(SETTINGS_DOC_REF, update, { merge: true });
    return decodeSettings({ ...(snapshot.exists() ? snapshot.data() : {}), ...update });
  });

  await refreshHomeAfterSave();
  return saved;
}

export function subscribeToSettings(
  callback: (data: SettingsData | null) => void
) {
  return onSnapshot(SETTINGS_DOC_REF, (snap) => {
    callback(snap.exists() ? decodeSettings(snap.data()) : null);
  });
}
