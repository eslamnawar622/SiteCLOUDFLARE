import { assertExpectedContent, sanitizeContent } from "@/lib/content-revision";
import { encodePreparedFields, readPreparedMedia } from "@/lib/prepared-media-storage";
import type { PreparedMedia } from "@/lib/media-upload-client";

import {
  runTransaction,
  limit,
  collection,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  doc,
  serverTimestamp,
  QueryDocumentSnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Offer } from "@/types/offer";

const OFFERS_COLLECTION = collection(db, "offers");

function removeUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const cleaned: Partial<T> = {};
  for (const key in obj) {
    if (obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  }
  return cleaned;
}

function mapDocToOffer(docSnap: QueryDocumentSnapshot<DocumentData>): Offer {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title,
    description: data.description,
    imageMedia: readPreparedMedia(data, 'imageMedia') || undefined,
    videoMedia: readPreparedMedia(data, 'videoMedia') || undefined,
    imageUrl: data.imageUrl || undefined,
    imageKey: data.imageKey || undefined,
    videoUrl: data.videoUrl || undefined,
    videoKey: data.videoKey || undefined,
    // ✅ صور الغلاف (poster) المستخرجة من الفيديو — فريم منفصل لكل جهاز
    posterUrlDesktop: data.posterUrlDesktop || undefined,
    posterKeyDesktop: data.posterKeyDesktop || undefined,
    posterUrlMobile: data.posterUrlMobile || undefined,
    posterKeyMobile: data.posterKeyMobile || undefined,
    status: data.status,
    startDate: (data.startDate as Timestamp)?.toDate?.() || new Date(),
    endDate: data.endDate ? (data.endDate as Timestamp).toDate() : undefined,
    badgeText: data.badgeText || undefined,
    badgePositionMobile: data.badgePositionMobile || undefined,
    badgePositionDesktop: data.badgePositionDesktop || undefined,
    badgeOrientationMobile: data.badgeOrientationMobile || undefined,
    badgeOrientationDesktop: data.badgeOrientationDesktop || undefined,
    badgeSizeMobile: data.badgeSizeMobile || undefined,
    badgeSizeDesktop: data.badgeSizeDesktop || undefined,
    displayDate: data.displayDate || undefined,
    showDate: data.showDate !== false,
    currentMobileHeight: data.currentMobileHeight || undefined,
    currentDesktopHeight: data.currentDesktopHeight || undefined,
    currentDesktopWidth: data.currentDesktopWidth || undefined,
    cardHeight: data.cardHeight || undefined,
    cardCols: data.cardCols || undefined,
    stats: data.stats
      ? {
          totalViews: data.stats.totalViews || 0,
          totalClicks: data.stats.totalClicks || 0,
          mobileViews: data.stats.mobileViews || 0,
          desktopViews: data.stats.desktopViews || 0,
          history: Array.isArray(data.stats.history) ? data.stats.history : [],
        }
      : undefined,
  };
}

// ============================================
// 📌 قراءة لمرة واحدة
// ============================================

export async function getCurrentOffer(): Promise<Offer | null> {
  const q = query(OFFERS_COLLECTION, where("status", "==", "current"), limit(1));
  const snapshot = await getDocs(q);
  const visible = snapshot.docs.find(document => !document.data().isDeleted);
  return visible ? mapDocToOffer(visible) : null;
}

async function getUniqueCurrentOffer(): Promise<Offer | null> {
  const snapshot = await getDocs(query(OFFERS_COLLECTION, where("status", "==", "current"), limit(2)));
  if (snapshot.docs.length > 1) throw new Error("يوجد أكثر من عرض حالي. يلزم مراجعة الحالة قبل النشر.");
  return snapshot.empty ? null : mapDocToOffer(snapshot.docs[0]);
}

export async function getArchivedOffers(): Promise<Offer[]> {
  const q = query(
    OFFERS_COLLECTION,
    where("status", "==", "archived"),
    orderBy("startDate", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.filter(document => !document.data().isDeleted).map(mapDocToOffer);
}

// ============================================
// 📡 اشتراك لحظي (للأدمن)
// ============================================

export function subscribeToCurrentOffer(
  callback: (offer: Offer | null) => void
) {
  const q = query(OFFERS_COLLECTION, where("status", "==", "current"), limit(1));
  return onSnapshot(q, (snapshot) => {
    const visible = snapshot.docs.find(document => !document.data().isDeleted);
    callback(visible ? mapDocToOffer(visible) : null);
  });
}

export function subscribeToArchivedOffers(
  callback: (offers: Offer[]) => void
) {
  const q = query(
    OFFERS_COLLECTION,
    where("status", "==", "archived"),
    orderBy("startDate", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.filter(document => !document.data().isDeleted).map(mapDocToOffer));
  });
}

// ============================================
// ✏️ إضافة / تعديل / حذف / أرشفة / استرجاع
// ============================================

export interface OfferInput {
  [key: string]: string | number | boolean | PreparedMedia | undefined | null;
  title: string;
  description: string;
  imageMedia?: PreparedMedia | null;
  videoMedia?: PreparedMedia | null;
  badgeText?: string;
  badgePositionMobile?: string;
  badgePositionDesktop?: string;
  badgeOrientationMobile?: string;
  badgeOrientationDesktop?: string;
  badgeSizeMobile?: number;
  badgeSizeDesktop?: number;
  imageUrl?: string;
  imageKey?: string;
  videoUrl?: string;
  videoKey?: string;
  // ✅ صور الغلاف (poster) المستخرجة من الفيديو — فريم منفصل لكل جهاز
  posterUrlDesktop?: string;
  posterKeyDesktop?: string;
  posterUrlMobile?: string;
  posterKeyMobile?: string;
  displayDate?: string;
  showDate?: boolean;
  cardHeight?: number;
  cardCols?: number;
  currentMobileHeight?: number;
  currentDesktopHeight?: number;
  currentDesktopWidth?: number;
}

export async function addCurrentOffer(data: OfferInput): Promise<string> {
  const docRef = await addDoc(OFFERS_COLLECTION, {
    ...sanitizeContent(encodePreparedFields(removeUndefined(data), ['imageMedia', 'videoMedia'])),
    status: "current",
    startDate: serverTimestamp(),
  });
  return docRef.id;
}

export async function addArchivedOffer(data: OfferInput): Promise<string> {
  const docRef = await addDoc(OFFERS_COLLECTION, {
    ...sanitizeContent(encodePreparedFields(removeUndefined(data), ['imageMedia', 'videoMedia'])),
    status: "archived",
    startDate: serverTimestamp(),
  });
  return docRef.id;
}

export async function archiveOffer(offerId: string): Promise<void> {
  const reference = doc(db, "offers", offerId);
  const pointer = doc(db, "settings", "currentOfferPublication");
  await runTransaction(db, async transaction => {
    const lock = await transaction.get(pointer);
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists()) throw new Error("العرض لم يعد موجودًا");
    transaction.update(reference, {status: "archived", endDate: Timestamp.now()});
    if ((lock.exists() && lock.data().offerId === offerId) || (!lock.exists() && snapshot.data().status === 'current')) {
      transaction.set(pointer, {offerId: null, revision: (lock.exists() && Number.isSafeInteger(lock.data().revision) ? lock.data().revision : 0) + 1});
    }
  });
}

export async function setOfferAsCurrent(offerId: string, expectedCurrent?: Offer | null): Promise<void> {
  const actualCurrent = await getUniqueCurrentOffer();
  const baseline = expectedCurrent === undefined ? actualCurrent : expectedCurrent;
  assertExpectedContent(actualCurrent ? offerContent(actualCurrent) : null, baseline ? offerContent(baseline) : null);
  const pointer = doc(db, "settings", "currentOfferPublication");
  const reference = doc(db, "offers", offerId);
  await runTransaction(db, async transaction => {
    const lock = await transaction.get(pointer);
    if (lock.exists() && (lock.data().offerId ?? null) !== (baseline?.id ?? null)) throw new Error("العرض الحالي اتغير. حدّث الصفحة قبل الاستعادة.");
    const target = await transaction.get(reference);
    if (!target.exists() || target.data().isDeleted) throw new Error("العرض المراد استعادته لم يعد موجودًا");
    const previous = baseline && baseline.id !== offerId ? doc(db, "offers", baseline.id) : null;
    if (previous && baseline) {
      const current = await transaction.get(previous);
      if (!current.exists() || current.data().status !== 'current') throw new Error("العرض الحالي اتغير. حدّث الصفحة.");
      assertExpectedContent(offerContent(mappedSnapshot(current)), offerContent(baseline));
    }
    if (previous) transaction.update(previous, {status: 'archived', endDate: Timestamp.now()});
    transaction.update(reference, {status: 'current', endDate: deleteField()});
    transaction.set(pointer, {offerId, revision: (lock.exists() && Number.isSafeInteger(lock.data().revision) ? lock.data().revision : 0) + 1});
  });
}

function offerContent(offer: Offer) {
  const {stats: _stats, ...content} = offer;
  void _stats;
  return content;
}
function mappedSnapshot(snapshot: {id: string; data: () => DocumentData | undefined}): Offer {
  return mapDocToOffer({id: snapshot.id, data: () => snapshot.data()!} as QueryDocumentSnapshot<DocumentData>);
}
export async function updateOffer(offerId: string, data: Partial<OfferInput>, expectedBase?: Offer): Promise<void> {
  const reference = doc(db, "offers", offerId);
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists() || snapshot.data().isDeleted) throw new Error("العرض لم يعد موجودًا. حدّث الصفحة قبل الحفظ.");
    if (!expectedBase && Object.keys(data).some(key => ["title", "description", "imageUrl", "imageKey", "videoUrl", "videoKey", "imageMedia", "videoMedia", "posterUrlDesktop", "posterUrlMobile"].includes(key))) throw new Error("نسخة العرض الأصلية غير متاحة. حدّث الصفحة قبل الحفظ.");
    assertExpectedContent(offerContent(mappedSnapshot(snapshot)), expectedBase ? offerContent(expectedBase) : undefined);
    transaction.update(reference, sanitizeContent(encodePreparedFields(removeUndefined(data), ['imageMedia', 'videoMedia'])));
  });
}

/** Archive and publish atomically; a pointer serializes concurrent first saves.
 * Existing deny-write rules remain a release prerequisite. */
export async function replaceCurrentOffer(data: OfferInput, expectedCurrent: Offer | null): Promise<string> {
  const actualCurrent = await getUniqueCurrentOffer();
  assertExpectedContent(actualCurrent ? offerContent(actualCurrent) : null, expectedCurrent ? offerContent(expectedCurrent) : null);
  const pointer = doc(db, "settings", "currentOfferPublication");
  const next = doc(OFFERS_COLLECTION);
  await runTransaction(db, async transaction => {
    const lock = await transaction.get(pointer);
    if (lock.exists() && (lock.data().offerId ?? null) !== (expectedCurrent?.id ?? null)) {
      throw new Error("العرض الحالي اتغير من جلسة تانية. حدّث الصفحة قبل النشر.");
    }
    const previous = expectedCurrent ? doc(db, "offers", expectedCurrent.id) : null;
    if (previous && expectedCurrent) {
      const snapshot = await transaction.get(previous);
      if (!snapshot.exists() || snapshot.data().status !== 'current') throw new Error("العرض الحالي اتغير. حدّث الصفحة.");
      assertExpectedContent(offerContent(mappedSnapshot(snapshot)), offerContent(expectedCurrent));
    }
    const now = Timestamp.now();
    if (previous) transaction.update(previous, {status: "archived", endDate: now});
    transaction.set(next, sanitizeContent({...encodePreparedFields(removeUndefined(data), ['imageMedia', 'videoMedia']), status: "current", startDate: now}));
    transaction.set(pointer, {offerId: next.id, revision: (lock.exists() && Number.isSafeInteger(lock.data().revision) ? lock.data().revision : 0) + 1});
  });
  return next.id;
}

export async function deleteOffer(offerId: string): Promise<void> {
  const reference = doc(db, "offers", offerId);
  const pointer = doc(db, "settings", "currentOfferPublication");
  await runTransaction(db, async transaction => {
    const lock = await transaction.get(pointer);
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists()) return;
    transaction.update(reference, {isDeleted: true, status: 'archived', deletedAt: Timestamp.now(), endDate: Timestamp.now()});
    if ((lock.exists() && lock.data().offerId === offerId) || (!lock.exists() && snapshot.data().status === 'current')) {
      transaction.set(pointer, {offerId: null, revision: (lock.exists() && Number.isSafeInteger(lock.data().revision) ? lock.data().revision : 0) + 1});
    }
  });
}

// ============================================
// 📊 إحصائيات
// ============================================

interface StatsData {
  totalViews: number;
  totalClicks: number;
  mobileViews: number;
  desktopViews: number;
  history: HistoryEntry[];
}

interface HistoryEntry {
  date: string;
  views: number;
  clicks: number;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function createEmptyStats(): StatsData {
  return {
    totalViews: 0,
    totalClicks: 0,
    mobileViews: 0,
    desktopViews: 0,
    history: [],
  };
}

function trimHistory(history: HistoryEntry[]): HistoryEntry[] {
  if (history.length <= 30) return history;
  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.slice(-30);
}

export async function trackOfferView(
  offerId: string,
  isDesktop: boolean
): Promise<void> {
  const ref = doc(db, "offers", offerId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const data = snap.data();
  const today = getToday();

  const stats: StatsData = data.stats ? { ...createEmptyStats(), ...data.stats } : createEmptyStats();

  const existingDay = stats.history.find((h: HistoryEntry) => h.date === today);
  if (existingDay) {
    existingDay.views += 1;
  } else {
    stats.history.push({ date: today, views: 1, clicks: 0 });
    stats.history = trimHistory(stats.history);
  }

  stats.totalViews += 1;
  if (isDesktop) {
    stats.desktopViews += 1;
  } else {
    stats.mobileViews += 1;
  }

  await updateDoc(ref, { stats: stats as unknown as Record<string, unknown> });
}

export async function trackOfferClick(
  offerId: string,
  isDesktop: boolean
): Promise<void> {
  const ref = doc(db, "offers", offerId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const data = snap.data();
  const today = getToday();

  const stats: StatsData = data.stats ? { ...createEmptyStats(), ...data.stats } : createEmptyStats();

  const existingDay = stats.history.find((h: HistoryEntry) => h.date === today);
  if (existingDay) {
    existingDay.clicks += 1;
  } else {
    stats.history.push({ date: today, views: 0, clicks: 1 });
    stats.history = trimHistory(stats.history);
  }

  stats.totalClicks += 1;
  if (isDesktop) {
    stats.desktopViews += 1;
  } else {
    stats.mobileViews += 1;
  }

  await updateDoc(ref, { stats: stats as unknown as Record<string, unknown> });
}
