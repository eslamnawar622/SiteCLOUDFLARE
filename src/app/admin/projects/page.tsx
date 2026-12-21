"use client";
import { useMediaUploader, useMediaDraft, type PreparedMedia } from "@/lib/media-upload-client";
import MediaUploadProgress, { MediaDraftRecovery } from "@/components/admin/MediaUploadProgress";


import { useState, useEffect } from "react";
import Image from "@/components/shared/PreparedImage";
import {
  getAllProjects,
  addProject,
  updateProject,
  deleteProject,
} from "@/lib/firestore/projects";
import { getSettings, updateSettings } from "@/lib/firestore/settings";
import { Project } from "@/types/project";
import ProjectsGrid from "@/components/home/ProjectsGrid";

type GalleryImage = { url: string; key: string; media?: PreparedMedia };

const emptyForm = {
  slug: "",
  title: "",
  location: "",
  type: "",
  year: new Date().getFullYear(),
  description: "",
  shortDescription: "",
  badgeText: "",
  featured: false,
  cardWidth: "" as string | number,
  cardHeight: "" as string | number,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expectedBase, setExpectedBase] = useState<Project | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const mediaUploader = useMediaUploader(`projects:${editingId || "new"}`, "project", media => {
    setGallery(previous => previous.some(image => image.url === media.url) ? previous : [...previous, {url: media.url, key: media.key, media}]);
    setMainImageIndex(previous => previous === null ? 0 : previous);
  });

  const draftSession = useMediaDraft("projects:editor", {editingId, form, gallery, mainImageIndex, expectedBase}, draft => {
    if (!draft || typeof draft !== "object" || !draft.form || !Array.isArray(draft.gallery)) return;
    setEditingId(typeof draft.editingId === "string" ? draft.editingId : null);
    setExpectedBase(draft.expectedBase);
    setForm(draft.form); setGallery(draft.gallery);
    setMainImageIndex(typeof draft.mainImageIndex === "number" ? draft.mainImageIndex : null);
  }, !loading, draft => draft.editingId ? projects.find(item => item.id === draft.editingId) || {missing: true} : null);

  // ─── عنوان سكشن المشاريع في الصفحة الرئيسية ───
  const [sectionLabel, setSectionLabel] = useState("أعمالنا");
  const [sectionTitle, setSectionTitle] = useState("أحدث المشاريع");
  const [sectionLabelSize, setSectionLabelSize] = useState(14);
  const [sectionTitleSize, setSectionTitleSize] = useState(32);
  const [sectionLoading, setSectionLoading] = useState(true);
  const [sectionSaving, setSectionSaving] = useState(false);

  useEffect(() => {
    loadProjects();
    loadSectionSettings();
  }, []);

  async function loadProjects() {
    setLoading(true);
    const data = await getAllProjects();
    setProjects(data);
    setLoading(false);
  }

  async function loadSectionSettings() {
    setSectionLoading(true);
    const data = await getSettings();
    if (data) {
      setSectionLabel(data.projectsSectionLabel || "أعمالنا");
      setSectionTitle(data.projectsSectionTitle || "أحدث المشاريع");
      setSectionLabelSize(data.projectsSectionLabelSize || 14);
      setSectionTitleSize(data.projectsSectionTitleSize || 32);
    }
    setSectionLoading(false);
  }

  async function handleSaveSectionSettings() {
    setSectionSaving(true);
    try {
      await updateSettings({
        projectsSectionLabel: sectionLabel,
        projectsSectionTitle: sectionTitle,
        projectsSectionLabelSize: sectionLabelSize,
        projectsSectionTitleSize: sectionTitleSize,
      });
      alert("✅ تم حفظ عنوان السكشن");
    } catch (err) {
      console.error(err);
      alert("❌ فشل حفظ عنوان السكشن");
    } finally {
      setSectionSaving(false);
    }
  }

  function resetForm() {
    draftSession.begin({editingId: null, form: emptyForm, gallery: [], mainImageIndex: null, expectedBase: null});
    setExpectedBase(null);
    setForm(emptyForm);
    setGallery([]);
    setMainImageIndex(null);
    setEditingId(null);
    mediaUploader.clear();
  }

  function generateSlug() {
    const asciiSlug = form.title
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const slug = asciiSlug || `project-${Date.now().toString(36)}`;

    setForm((f) => ({ ...f, slug }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const result = await mediaUploader.upload(file);
        if (!result) break;
      }
    } finally {setUploading(false); input.value = "";}
  }

  async function handleDeleteImage(index: number) {
    if (!confirm("متأكد من حذف الصورة دي؟")) return;

    // Remove the draft reference only; retained originals and published media stay available.
    setGallery((prev) => prev.filter((_, i) => i !== index));

    if (mainImageIndex === index) {
      setMainImageIndex(gallery.length > 1 ? 0 : null);
    } else if (mainImageIndex !== null && index < mainImageIndex) {
      setMainImageIndex(mainImageIndex - 1);
    }
  }

  function startEdit(project: Project) {
    mediaUploader.clear();
    setEditingId(project.id); setExpectedBase(project);
    const nextForm = {
      slug: project.slug,
      title: project.title,
      location: project.location,
      type: project.type,
      year: project.year,
      description: project.description,
      shortDescription: project.shortDescription,
      badgeText: project.badgeText || "",
      featured: project.featured,
      cardWidth: project.cardWidth ?? "",
      cardHeight: project.cardHeight ?? "",
    };
    setForm(nextForm);

    const images: GalleryImage[] = project.gallery.map((url, i) => ({
      url,
      key: project.galleryKeys?.[i] || "",
      media: project.galleryMedia?.find(media => media.url === url),
    }));
    setGallery(images);
    const mainIdx = images.findIndex((img) => img.url === project.mainImage);
    setMainImageIndex(mainIdx >= 0 ? mainIdx : images.length > 0 ? 0 : null);
    draftSession.begin({editingId: project.id, form: nextForm, gallery: images, mainImageIndex: mainIdx >= 0 ? mainIdx : images.length > 0 ? 0 : null, expectedBase: project});

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteProject(project: Project) {
    if (!confirm(`متأكد من حذف مشروع "${project.title}"؟`)) return;

    // Catalog removal does not erase stored originals or shared delivery files.
    await deleteProject(project.id);
    if (editingId === project.id) resetForm();
    loadProjects();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mediaUploader.busy || draftSession.available) return;

    if (!form.slug || !form.title) {
      alert("لازم تدخل العنوان والـ slug على الأقل");
      return;
    }
    if (gallery.length === 0 || mainImageIndex === null) {
      alert("لازم ترفع صورة واحدة على الأقل وتختار صورة الغلاف");
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<Omit<Project, "id" | "createdAt">> = {
        slug: form.slug,
        title: form.title,
        location: form.location,
        type: form.type,
        year: Number(form.year),
        description: form.description,
        shortDescription: form.shortDescription,
        badgeText: form.badgeText,
        featured: form.featured,
        mainImage: gallery[mainImageIndex].url,
        gallery: gallery.map((g) => g.url),
        galleryKeys: gallery.map((g) => g.key),
        galleryMedia: gallery.flatMap(image => image.media ? [image.media] : []),
      };

      if (form.cardWidth) {
        payload.cardWidth = Number(form.cardWidth);
      }
      if (form.cardHeight) {
        payload.cardHeight = Number(form.cardHeight);
      }

      if (editingId) {
        if (!expectedBase || expectedBase.id !== editingId) throw new Error("بيانات النسخة الحالية مش كاملة. حدّث الصفحة وافتح العنصر من جديد قبل الحفظ.");
        await updateProject(editingId, payload, expectedBase);
      } else {
        await addProject(payload as Omit<Project, "id" | "createdAt">);
      }

      resetForm();
      loadProjects();
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "حصل خطأ أثناء الحفظ");
    } finally {
      setSaving(false);
    }
  }

  // 🔍 بيانات البريفيو الحي — نفس شكل Project بالظبط، من الفورم الحالي
  const previewProject: Project | null =
    mainImageIndex !== null && gallery[mainImageIndex]
      ? {
          id: "preview",
          slug: form.slug || "preview",
          title: form.title || "عنوان المشروع",
          location: form.location || "الموقع",
          type: form.type || "النوع",
          year: Number(form.year) || new Date().getFullYear(),
          description: form.description,
          shortDescription: form.shortDescription || "وصف مختصر للمشروع...",
          mainImage: gallery[mainImageIndex].url,
          gallery: gallery.map((g) => g.url),
          galleryKeys: gallery.map((g) => g.key),
          featured: form.featured,
          badgeText: form.badgeText,
          cardWidth: form.cardWidth ? Number(form.cardWidth) : undefined,
          cardHeight: form.cardHeight ? Number(form.cardHeight) : undefined,
          createdAt: new Date(),
        }
      : null;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-10">
      <h1 className="text-2xl font-bold text-text-primary">
        {editingId ? "تعديل مشروع" : "إضافة مشروع جديد"}
      </h1>
      <MediaDraftRecovery draft={draftSession} />

      {/* ═══════════════════════════════════════
          🏷️ عنوان سكشن المشاريع في الصفحة الرئيسية
      ═══════════════════════════════════════ */}
      <div className="bg-surface-raised border border-border rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-text-primary">
          🏷️ عنوان سكشن المشاريع في الصفحة الرئيسية
        </h2>

        {sectionLoading ? (
          <p className="text-text-muted text-sm">جاري التحميل...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm font-medium text-text-secondary">
                    النص الصغير (فوق العنوان)
                  </label>
                  <span className="text-xs text-text-muted">
                    {sectionLabelSize}px
                  </span>
                </div>
                <input
                  type="text"
                  value={sectionLabel}
                  onChange={(e) => setSectionLabel(e.target.value)}
                  className="w-full border border-border rounded-lg px-3 py-2 bg-surface mb-2"
                />
                <input
                  type="range"
                  min={10}
                  max={24}
                  step={1}
                  value={sectionLabelSize}
                  onChange={(e) => setSectionLabelSize(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-sm font-medium text-text-secondary">
                    العنوان الرئيسي (داخل الشريط الأزرق)
                  </label>
                  <span className="text-xs text-text-muted">
                    {sectionTitleSize}px
                  </span>
                </div>
                <input
                  type="text"
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  className="w-full border border-border rounded-lg px-3 py-2 bg-surface mb-2"
                />
                <input
                  type="range"
                  min={20}
                  max={56}
                  step={1}
                  value={sectionTitleSize}
                  onChange={(e) => setSectionTitleSize(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            </div>

            {/* بريفيو حي لشكل الشريط الأزرق */}
            <div className="border border-border rounded-xl overflow-hidden">
              <div className="bg-background py-10 px-6 text-center">
                <p
                  className="text-primary font-semibold mb-3 tracking-wide"
                  style={{ fontSize: sectionLabelSize }}
                >
                  {sectionLabel || "النص الصغير"}
                </p>
                <span
                  className="inline-block bg-primary text-white font-bold px-6 py-2 rounded-full"
                  style={{ fontSize: sectionTitleSize }}
                >
                  {sectionTitle || "العنوان"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveSectionSettings}
              disabled={sectionSaving}
              className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white py-2.5 rounded-full font-medium transition-colors"
            >
              {sectionSaving ? "جاري الحفظ..." : "💾 حفظ عنوان السكشن"}
            </button>
          </>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-raised border border-border rounded-2xl p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              العنوان
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Slug
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
                required
              />
              <button
                type="button"
                onClick={generateSlug}
                className="px-3 py-2 text-sm bg-surface border border-border rounded-lg whitespace-nowrap hover:bg-surface-raised"
              >
                توليد تلقائي
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              الموقع
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              النوع (يظهر تحت الكارت)
            </label>
            <input
              type="text"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              السنة
            </label>
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              نص الشريط الأزرق (Badge)
            </label>
            <input
              type="text"
              value={form.badgeText}
              onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
              placeholder="تصميم داخلي / شقة كاملة ..."
              className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">
            وصف مختصر (يظهر في الكارت)
          </label>
          <textarea
            value={form.shortDescription}
            onChange={(e) =>
              setForm({ ...form, shortDescription: e.target.value })
            }
            rows={2}
            className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">
            الوصف الكامل (صفحة التفاصيل)
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={5}
            className="w-full border border-border rounded-lg px-3 py-2 bg-surface"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-text-secondary">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          مشروع مميز (يظهر في الصفحة الرئيسية)
        </label>

        {/* رفع الصور */}
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            صور المشروع
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            disabled={uploading || mediaUploader.busy || draftSession.available}
            className="block text-sm"
          />
          <MediaUploadProgress kind="image" uploader={mediaUploader} />

          {gallery.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
              {gallery.map((img, index) => (
                <div
                  key={img.key + index}
                  className={`relative aspect-square border-2 rounded-lg overflow-hidden ${
                    mainImageIndex === index
                      ? "border-primary"
                      : "border-border"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={`صورة ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 flex items-center justify-between px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setMainImageIndex(index)}
                      className="text-xs text-white hover:underline"
                    >
                      {mainImageIndex === index ? "✓ الغلاف" : "اختر كغلاف"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(index)}
                      className="text-xs text-red-400 hover:underline"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 📐 التحكم في مقاس الكارت وصورة الغلاف */}
        <div className="border border-border rounded-xl p-4 space-y-4 bg-surface">
          <p className="text-sm font-semibold text-text-primary">
            📐 مقاس الكارت وصورة الغلاف
          </p>
          <p className="text-xs text-text-muted">
            سيبهم فاضيين لو عايز المقاس التلقائي الافتراضي (زي باقي الكروت)
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-text-secondary">
                  عرض الكارت (بكسل)
                </label>
                <span className="text-xs text-text-muted">
                  {form.cardWidth || "تلقائي"}
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={600}
                step={10}
                value={form.cardWidth || 320}
                onChange={(e) =>
                  setForm({ ...form, cardWidth: Number(e.target.value) })
                }
                className="w-full accent-primary"
              />
              {form.cardWidth && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, cardWidth: "" })}
                  className="text-xs text-red-500 hover:underline mt-1"
                >
                  إعادة للوضع التلقائي
                </button>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-text-secondary">
                  ارتفاع صورة الغلاف (بكسل)
                </label>
                <span className="text-xs text-text-muted">
                  {form.cardHeight || "تلقائي (4:3)"}
                </span>
              </div>
              <input
                type="range"
                min={150}
                max={500}
                step={10}
                value={form.cardHeight || 240}
                onChange={(e) =>
                  setForm({ ...form, cardHeight: Number(e.target.value) })
                }
                className="w-full accent-primary"
              />
              {form.cardHeight && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, cardHeight: "" })}
                  className="text-xs text-red-500 hover:underline mt-1"
                >
                  إعادة للوضع التلقائي
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || uploading || mediaUploader.busy || draftSession.available}
            className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50"
          >
            {saving ? "جاري الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة المشروع"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2 rounded-lg border border-border text-text-secondary hover:bg-surface"
            >
              إلغاء
            </button>
          )}
        </div>
      </form>

      {/* 🔍 البريفيو الحي — نفس بنية السكشن الحقيقي في الصفحة الرئيسية بالظبط */}
      {previewProject && (
        <div>
          <h2 className="text-xl font-bold text-text-primary mb-4">
            🔍 معاينة حية (نفس شكل ومقاس السكشن الحقيقي في الصفحة الرئيسية)
          </h2>
          <div className="border border-border rounded-2xl overflow-hidden">
            <div className="bg-background py-16 px-6 md:px-12">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-6">
                  <p
                    className="text-primary font-semibold mb-3 tracking-wide"
                    style={{ fontSize: sectionLabelSize }}
                  >
                    {sectionLabel}
                  </p>
                  <span
                    className="inline-block bg-primary text-white font-bold px-6 py-2 rounded-full"
                    style={{ fontSize: sectionTitleSize }}
                  >
                    {sectionTitle}
                  </span>
                </div>
                <div className="flex justify-end mb-10">
                  <span className="text-primary font-medium opacity-50 cursor-not-allowed">
                    عرض الكل ←
                  </span>
                </div>
                <ProjectsGrid projects={[previewProject]} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* قائمة المشاريع الحالية */}
      <div>
        <h2 className="text-xl font-bold text-text-primary mb-4">
          المشاريع الحالية
        </h2>
        {loading ? (
          <p className="text-text-muted">جاري التحميل...</p>
        ) : projects.length === 0 ? (
          <p className="text-text-muted">لا توجد مشاريع بعد</p>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex items-center gap-4 bg-surface-raised border border-border rounded-xl p-3"
              >
                <Image
                  src={project.mainImage}
                  alt={project.title}
                  width={64}
                  height={64}
                  className="object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-medium text-text-primary">
                    {project.title}
                  </p>
                  <p className="text-sm text-text-muted">
                    {project.location} • {project.year}
                  </p>
                </div>
                <button
                  onClick={() => startEdit(project)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-surface"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDeleteProject(project)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-red-300 text-red-500 hover:bg-red-50"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}