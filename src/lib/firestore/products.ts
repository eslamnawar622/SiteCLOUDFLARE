import { isPublishedProduct } from "../product-visibility";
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
import { Product } from "@/types/product";
import { CATALOG_PAGE_SIZE, buildCatalogPage, validateCatalogCursor, assertCatalogRequestActive, type CatalogCursor, type CatalogPage } from "@/lib/catalog-page";

function mapDoc(id: string, data: DocumentData): Product {
  return {
    id,
    slug: data.slug,
    name: data.name,
    category: data.category,
    price: data.price,
    description: data.description,
    shortDescription: data.shortDescription,
    mainImage: data.mainImage,
    gallery: data.gallery || [],
    galleryMedia: readGalleryMedia(data),
    galleryKeys: data.galleryKeys || [],
    featured: data.featured,
    cardWidth: data.cardWidth ?? undefined,
    cardHeight: data.cardHeight ?? undefined,
    imageFit: data.imageFit ?? undefined,
    imagePositionX: data.imagePositionX ?? undefined,
    imagePositionY: data.imagePositionY ?? undefined,
    imageZoom: data.imageZoom ?? undefined,
    createdAt: data.createdAt?.toDate() || new Date(),
  };
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const productsRef = collection(db, "products");
  const q = query(
    productsRef,
    where("featured", "==", true),
    orderBy("createdAt", "desc"),
    limit(8)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDoc(d.id, d.data())).filter(isPublishedProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isPublishedProduct({slug})) return null;
  const productsRef = collection(db, "products");
  const q = query(productsRef, where("slug", "==", slug), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return mapDoc(d.id, d.data());
}

export async function getAllProducts(): Promise<Product[]> {
  const productsRef = collection(db, "products");
  const q = query(productsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDoc(d.id, d.data()));
}

/** Public catalog only. The administrator's getAllProducts behavior remains unchanged. */
export async function getProductsPage(cursor?: CatalogCursor | null, signal?: AbortSignal): Promise<CatalogPage<Product>> {
  assertCatalogRequestActive(signal);
  const boundary = validateCatalogCursor(cursor);
  const ordered = [orderBy("createdAt", "desc"), orderBy(documentId(), "desc")];
  const constraints = boundary ? [...ordered, startAfter(new Timestamp(boundary.seconds, boundary.nanoseconds), boundary.id)] : ordered;
  const snapshot = await getDocs(query(collection(db, "products"), ...constraints, limit(CATALOG_PAGE_SIZE + 3)));
  assertCatalogRequestActive(signal);
  return buildCatalogPage(snapshot.docs.filter(d => isPublishedProduct({slug: d.data().slug})).map(document => {
    const data = document.data();
    const timestamp = data.createdAt as Timestamp;
    return {item: mapDoc(document.id, data), cursor: {id: document.id, seconds: timestamp.seconds, nanoseconds: timestamp.nanoseconds}};
  }));
}

// ✅ إضافة منتج جديد
export async function addProduct(
  data: Omit<Product, "id" | "createdAt">
): Promise<string> {
  const productsRef = collection(db, "products");
  const docRef = await addDoc(productsRef, {
    ...sanitizeContent(encodePreparedFields(data, ['galleryMedia'])),
    createdAt: Timestamp.now(),
  });
  await refreshHomeAfterSave();
  return docRef.id;
}

// ✅ تعديل منتج موجود
export async function updateProduct(
  id: string,
  data: Partial<Omit<Product, "id" | "createdAt">>,
  expectedBase: Product
): Promise<void> {
  const productRef = doc(db, "products", id);
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(productRef);
    if (!snapshot.exists() || snapshot.data().isDeleted) throw new Error("العنصر لم يعد موجودًا. حدّث الصفحة قبل الحفظ.");
    if (!expectedBase) throw new Error("نسخة التعديل الأصلية غير متاحة. حدّث الصفحة قبل الحفظ.");
    assertExpectedContent(mapDoc(snapshot.id, snapshot.data()), expectedBase);
    transaction.update(productRef, sanitizeContent(encodePreparedFields(data, ['galleryMedia'])));
  });
  await refreshHomeAfterSave();
}

// ✅ حذف منتج
export async function deleteProduct(id: string): Promise<void> {
  const productRef = doc(db, "products", id);
  await deleteDoc(productRef);
  await refreshHomeAfterSave();
}
