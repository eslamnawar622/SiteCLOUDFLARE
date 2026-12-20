import { refreshHomeAfterSave } from "@/lib/refresh-home";
import { assertExpectedContent, sanitizeContent } from "@/lib/content-revision";
import { encodePreparedFields, readGalleryMedia } from "@/lib/prepared-media-storage";
import {
  runTransaction,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  startAfter,
  documentId,
  limit,
  Timestamp,
  DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Project } from "@/types/project";
import { CATALOG_PAGE_SIZE, buildCatalogPage, validateCatalogCursor, assertCatalogRequestActive, type CatalogCursor, type CatalogPage } from "@/lib/catalog-page";

function mapDoc(id: string, data: DocumentData): Project {
  return {
    id,
    slug: data.slug,
    title: data.title,
    location: data.location,
    type: data.type,
    year: data.year,
    description: data.description,
    shortDescription: data.shortDescription,
    mainImage: data.mainImage,
    gallery: data.gallery || [],
    galleryMedia: readGalleryMedia(data),
    galleryKeys: data.galleryKeys || [],
    featured: data.featured,
    badgeText: data.badgeText || "",
    cardWidth: data.cardWidth ?? undefined,
    cardHeight: data.cardHeight ?? undefined,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const projectsRef = collection(db, "projects");
  const q = query(
    projectsRef,
    where("featured", "==", true),
    orderBy("createdAt", "desc"),
    limit(8)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDoc(d.id, d.data()));
}

export async function getAllProjects(): Promise<Project[]> {
  const projectsRef = collection(db, "projects");
  const q = query(projectsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDoc(d.id, d.data()));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projectsRef = collection(db, "projects");
  const q = query(projectsRef, where("slug", "==", slug), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return mapDoc(d.id, d.data());
}

/** Public catalog only. The administrator's getAllProjects behavior remains unchanged. */
export async function getProjectsPage(cursor?: CatalogCursor | null, signal?: AbortSignal): Promise<CatalogPage<Project>> {
  assertCatalogRequestActive(signal);
  const boundary = validateCatalogCursor(cursor);
  const ordered = [orderBy("createdAt", "desc"), orderBy(documentId(), "desc")];
  const constraints = boundary ? [...ordered, startAfter(new Timestamp(boundary.seconds, boundary.nanoseconds), boundary.id)] : ordered;
  const snapshot = await getDocs(query(collection(db, "projects"), ...constraints, limit(CATALOG_PAGE_SIZE + 1)));
  assertCatalogRequestActive(signal);
  return buildCatalogPage(snapshot.docs.map(document => {
    const data = document.data();
    const timestamp = data.createdAt as Timestamp;
    return {item: mapDoc(document.id, data), cursor: {id: document.id, seconds: timestamp.seconds, nanoseconds: timestamp.nanoseconds}};
  }));
}

// ✅ إضافة مشروع جديد
export async function addProject(
  data: Omit<Project, "id" | "createdAt">
): Promise<string> {
  const projectsRef = collection(db, "projects");
  const docRef = await addDoc(projectsRef, {
    ...sanitizeContent(encodePreparedFields(data, ['galleryMedia'])),
    createdAt: Timestamp.now(),
  });
  await refreshHomeAfterSave();
  return docRef.id;
}

// ✅ تعديل مشروع موجود
export async function updateProject(
  id: string,
  data: Partial<Omit<Project, "id" | "createdAt">>,
  expectedBase: Project
): Promise<void> {
  const projectRef = doc(db, "projects", id);
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(projectRef);
    if (!snapshot.exists() || snapshot.data().isDeleted) throw new Error("العنصر لم يعد موجودًا. حدّث الصفحة قبل الحفظ.");
    if (!expectedBase) throw new Error("نسخة التعديل الأصلية غير متاحة. حدّث الصفحة قبل الحفظ.");
    assertExpectedContent(mapDoc(snapshot.id, snapshot.data()), expectedBase);
    transaction.update(projectRef, sanitizeContent(encodePreparedFields(data, ['galleryMedia'])));
  });
  await refreshHomeAfterSave();
}

// ✅ حذف مشروع
export async function deleteProject(id: string): Promise<void> {
  const projectRef = doc(db, "projects", id);
  await deleteDoc(projectRef);
  await refreshHomeAfterSave();
}
