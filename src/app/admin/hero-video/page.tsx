"use client";
import { useMediaUploader, useMediaDraft, mediaVariant, type PreparedMedia } from "@/lib/media-upload-client";
import MediaUploadProgress, { MediaDraftRecovery } from "@/components/admin/MediaUploadProgress";


import { useState, useRef, useEffect } from "react";
import Image from "@/components/shared/PreparedImage";
import { getSettings, updateSettings, type SettingsData } from "@/lib/firestore/settings";

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// ─── مكوّن صغير لعرض لينك مع زرار نسخ ───
function LinkField({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error(error);
    }
  }

  if (!url) return null;

  return (
    <div className="space-y-1">
      <p className="text-xs text-text-muted">{label}</p>
      <div className="flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={url}
          onClick={(e) => (e.target as HTMLInputElement).select()}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-border bg-surface text-text-primary text-xs truncate dir-ltr text-left"
          dir="ltr"
        />
        <button
          onClick={handleCopy}
          type="button"
          className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1 ${
            copied
              ? "bg-green-50 border-green-300 text-green-600"
              : "border-border text-text-secondary hover:bg-surface"
          }`}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "اتنسخ" : "نسخ"}
        </button>
      </div>
    </div>
  );
}

interface PendingVideo {
  file: File;
  videoUrl: string;
  publicId: string;
  duration: number;
  accountId: string;
  fileExt: string;
}

export default function AdminHeroVideoPage() {
  const [manualFrames, setManualFrames] = useState(false);
  const [desktopMedia, setDesktopMedia] = useState<PreparedMedia | null>(null);
  const [mobileMedia, setMobileMedia] = useState<PreparedMedia | null>(null);

  // ─── لابتوب ───
  const [heroDesktopVideoUrl, setHeroDesktopVideoUrl] = useState("");
  const [heroDesktopVideoKey, setHeroDesktopVideoKey] = useState("");
  const [heroDesktopPosterUrl, setHeroDesktopPosterUrl] = useState("");
  const [heroDesktopPosterKey, setHeroDesktopPosterKey] = useState("");
  const [finalizingDesktop, setFinalizingDesktop] = useState(false);
  const [pendingDesktop, setPendingDesktop] = useState<PendingVideo | null>(null);
  const [desktopFrame, setDesktopFrame] = useState(0);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const desktopPreviewRef = useRef<HTMLVideoElement>(null);

  // ─── موبايل ───
  const [heroMobileVideoUrl, setHeroMobileVideoUrl] = useState("");
  const [heroMobileVideoKey, setHeroMobileVideoKey] = useState("");
  const [heroMobilePosterUrl, setHeroMobilePosterUrl] = useState("");
  const [heroMobilePosterKey, setHeroMobilePosterKey] = useState("");
  const [finalizingMobile, setFinalizingMobile] = useState(false);
  const [pendingMobile, setPendingMobile] = useState<PendingVideo | null>(null);
  const [mobileFrame, setMobileFrame] = useState(0);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const mobilePreviewRef = useRef<HTMLVideoElement>(null);

  const [expectedBase, setExpectedBase] = useState<SettingsData | null>(null);
  const loadedBase = useRef<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const desktopUploader = useMediaUploader("hero:desktop", "hero", media => {
    const variant = mediaVariant(media, "desktop");
    setDesktopMedia(media); setHeroDesktopVideoUrl(variant.url); setHeroDesktopVideoKey(variant.key);
    setHeroDesktopPosterUrl(media.posterUrlDesktop || ""); setHeroDesktopPosterKey(media.posterKeyDesktop || "");
    setPendingDesktop(null);
  });
  const mobileUploader = useMediaUploader("hero:mobile", "hero", media => {
    const variant = mediaVariant(media, "mobile");
    setMobileMedia(media); setHeroMobileVideoUrl(variant.url); setHeroMobileVideoKey(variant.key);
    setHeroMobilePosterUrl(media.posterUrlMobile || ""); setHeroMobilePosterKey(media.posterKeyMobile || "");
    setPendingMobile(null);
  });
  useEffect(() => () => {if (pendingDesktop?.videoUrl.startsWith("blob:")) URL.revokeObjectURL(pendingDesktop.videoUrl);}, [pendingDesktop?.videoUrl]);
  useEffect(() => () => {if (pendingMobile?.videoUrl.startsWith("blob:")) URL.revokeObjectURL(pendingMobile.videoUrl);}, [pendingMobile?.videoUrl]);

  useEffect(() => {
    async function load() {
      const data = await getSettings();
      loadedBase.current = data; setExpectedBase(data);
      if (data) {
        setDesktopMedia(data.heroDesktopMedia || null); setMobileMedia(data.heroMobileMedia || null);
        setHeroDesktopVideoUrl(data.heroDesktopVideoUrl || "");
        setHeroDesktopVideoKey(data.heroDesktopVideoKey || "");
        setHeroDesktopPosterUrl(data.heroDesktopPosterUrl || "");
        setHeroDesktopPosterKey(data.heroDesktopPosterKey || "");

        setHeroMobileVideoUrl(data.heroMobileVideoUrl || "");
        setHeroMobileVideoKey(data.heroMobileVideoKey || "");
        setHeroMobilePosterUrl(data.heroMobilePosterUrl || "");
        setHeroMobilePosterKey(data.heroMobilePosterKey || "");
      }
      setLoading(false);
    }
    load();
  }, []);

  const draftValue = {desktopMedia, mobileMedia, heroDesktopVideoUrl, heroDesktopVideoKey, heroDesktopPosterUrl, heroDesktopPosterKey,
    heroMobileVideoUrl, heroMobileVideoKey, heroMobilePosterUrl, heroMobilePosterKey, expectedBase};
  const draftSession = useMediaDraft("hero:editor", draftValue, draft => {
    if (!draft || typeof draft.heroDesktopVideoUrl !== "string") return;
    setExpectedBase(draft.expectedBase);
    setDesktopMedia(draft.desktopMedia); setMobileMedia(draft.mobileMedia);
    setHeroDesktopVideoUrl(draft.heroDesktopVideoUrl); setHeroDesktopVideoKey(draft.heroDesktopVideoKey);
    setHeroDesktopPosterUrl(draft.heroDesktopPosterUrl); setHeroDesktopPosterKey(draft.heroDesktopPosterKey);
    setHeroMobileVideoUrl(draft.heroMobileVideoUrl); setHeroMobileVideoKey(draft.heroMobileVideoKey);
    setHeroMobilePosterUrl(draft.heroMobilePosterUrl); setHeroMobilePosterKey(draft.heroMobilePosterKey);
  }, !loading, () => loadedBase.current);

  function getFileExt(fileName: string): string {
    const parts = fileName.split(".");
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "mp4";
  }

  // ═══════════════════════════════════════════
  // خطوة ١: رفع مؤقت على Cloudinary
  // ═══════════════════════════════════════════
  async function handleDesktopFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget; const file = input.files?.[0]; if (!file) return;
    setDesktopFrame(0);
    if (manualFrames) {
      desktopUploader.clear();
      setPendingDesktop({file, videoUrl: URL.createObjectURL(file), duration: 0, publicId: "", accountId: "", fileExt: getFileExt(file.name)});
    } else {await desktopUploader.upload(file);}
    input.value = "";
  }

  async function handleMobileFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget; const file = input.files?.[0]; if (!file) return;
    setMobileFrame(0);
    if (manualFrames) {
      mobileUploader.clear();
      setPendingMobile({file, videoUrl: URL.createObjectURL(file), duration: 0, publicId: "", accountId: "", fileExt: getFileExt(file.name)});
    } else {await mobileUploader.upload(file);}
    input.value = "";
  }

  // ═══════════════════════════════════════════
  // السلايدر: تحريك الفيديو للفريم المختار
  // ═══════════════════════════════════════════
  function handleDesktopFrameChange(value: number) {
    setDesktopFrame(value);
    if (desktopPreviewRef.current) {
      desktopPreviewRef.current.currentTime = value;
    }
  }

  function handleMobileFrameChange(value: number) {
    setMobileFrame(value);
    if (mobilePreviewRef.current) {
      mobilePreviewRef.current.currentTime = value;
    }
  }

  // ═══════════════════════════════════════════
  // خطوة ٢: اعتماد الفريم → نقل نهائي لـ R2
  // ═══════════════════════════════════════════
  async function handleConfirmDesktopFrame() {
    if (!pendingDesktop) return;
    setFinalizingDesktop(true);
    try {await desktopUploader.upload(pendingDesktop.file, {frameSecondDesktop: desktopFrame, frameSecondMobile: desktopFrame});}
    finally {setFinalizingDesktop(false);}
  }

  async function handleConfirmMobileFrame() {
    if (!pendingMobile) return;
    setFinalizingMobile(true);
    try {await mobileUploader.upload(pendingMobile.file, {frameSecondDesktop: mobileFrame, frameSecondMobile: mobileFrame});}
    finally {setFinalizingMobile(false);}
  }

  function handleCancelDesktopPending() {
    setPendingDesktop(null);
    setDesktopFrame(0);
  }

  function handleCancelMobilePending() {
    setPendingMobile(null);
    setMobileFrame(0);
  }

  // ─── حذف فيديو اللاب ───
  async function handleDeleteDesktop() {
    if (!heroDesktopVideoUrl) return;
    if (!confirm("متأكد إنك عايز تحذف فيديو اللاب؟")) return;

    desktopUploader.clear(); setDesktopMedia(null);

    setHeroDesktopVideoUrl("");
    setHeroDesktopVideoKey("");
    setHeroDesktopPosterUrl("");
    setHeroDesktopPosterKey("");

    alert("اتشال الفيديو من المسودة. احفظ التغييرات لتطبيقها على الموقع.");
  }

  // ─── حذف فيديو الموبايل ───
  async function handleDeleteMobile() {
    if (!heroMobileVideoUrl) return;
    if (!confirm("متأكد إنك عايز تحذف فيديو الموبايل؟")) return;

    mobileUploader.clear(); setMobileMedia(null);

    setHeroMobileVideoUrl("");
    setHeroMobileVideoKey("");
    setHeroMobilePosterUrl("");
    setHeroMobilePosterKey("");

    alert("اتشال الفيديو من المسودة. احفظ التغييرات لتطبيقها على الموقع.");
  }

  // Publish only ready draft media through the existing Save control.
  async function handleSaveAccounts() {
    if (draftSession.available || desktopUploader.busy || mobileUploader.busy) return;
    setSaving(true);
    try {
      const saved = await updateSettings({heroDesktopVideoUrl, heroDesktopVideoKey, heroDesktopPosterUrl, heroDesktopPosterKey,
        heroMobileVideoUrl, heroMobileVideoKey, heroMobilePosterUrl, heroMobilePosterKey,
        heroDesktopMedia: desktopMedia, heroMobileMedia: mobileMedia}, expectedBase);
      loadedBase.current = saved; setExpectedBase(saved);
      draftSession.begin({...draftValue, expectedBase: saved});
      desktopUploader.clear(); mobileUploader.clear();
      alert("✅ تم حفظ الفيديوهات والإعدادات");
    } catch (error) {console.error(error); alert(error instanceof Error ? error.message : "فشل الحفظ. الملفات الجاهزة محفوظة للمحاولة مرة أخرى.");}
    finally {setSaving(false);}
  }

  if (loading) return <p className="text-text-muted p-6">جاري التحميل...</p>;

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <h1 className="text-2xl font-bold text-text-primary mb-2">
        🎬 إدارة فيديو الهيرو
      </h1>
      <MediaDraftRecovery draft={draftSession} />
      <p className="text-text-muted text-sm mb-8">
        ارفع الفيديو عادي. بنجهز تلقائيًا نسخ سريعة وصور غلاف، والفيديو الحالي بيفضل ظاهر لحد ما تحفظ التغييرات.
      </p>

      <label className="mb-4 flex items-center gap-2 text-sm text-text-primary"><input type="checkbox" checked={manualFrames} disabled={desktopUploader.busy || mobileUploader.busy} onChange={event => setManualFrames(event.target.checked)} />اختيار صورة الغلاف يدويًا قبل التجهيز (اختياري)</label>
      <div className="grid md:grid-cols-2 gap-6">
        {/* ═══════════════ فيديو اللاب/تاب ═══════════════ */}
        <div className="bg-surface-raised border border-border rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            🖥️ فيديو اللاب / التاب (أفقي)
          </h2>

          <MediaUploadProgress kind="video" uploader={desktopUploader} />
          {/* ─── وضع اختيار الفريم (فيديو مؤقت جديد) ─── */}
          {pendingDesktop ? (
            <div className="space-y-3 border border-primary/40 rounded-lg p-3 bg-primary/5">
              <p className="text-xs font-medium text-primary">🎯 اختر فريم الغلاف بتحريك السلايدر</p>
              <div className="rounded-lg overflow-hidden border border-border bg-black aspect-video">
                <video
                  ref={desktopPreviewRef}
                  src={pendingDesktop.videoUrl}
                  onLoadedMetadata={event => {const duration = event.currentTarget.duration; if (Number.isFinite(duration)) setPendingDesktop(previous => previous ? {...previous, duration} : null);}}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                  preload="auto"
                />
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(pendingDesktop.duration - 0.1, 0.1)}
                step={0.1}
                value={desktopFrame}
                onChange={(e) => handleDesktopFrameChange(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-text-muted">
                <span>0:00</span>
                <span>{desktopFrame.toFixed(1)}s</span>
                <span>{pendingDesktop.duration.toFixed(1)}s</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmDesktopFrame}
                  disabled={finalizingDesktop}
                  className="flex-1 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white py-2 rounded-full text-sm font-bold transition-colors"
                >
                  {finalizingDesktop ? "⏳ جاري الاعتماد..." : "✅ اعتماد الفريم ده"}
                </button>
                <button
                  onClick={handleCancelDesktopPending}
                  disabled={finalizingDesktop}
                  className="px-4 border border-border rounded-full text-sm text-text-secondary hover:bg-surface disabled:opacity-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* المعاينة النهائية المحفوظة */}
              {heroDesktopVideoUrl ? (
                <div className="space-y-3">
                  <div className="rounded-lg overflow-hidden border border-border bg-black aspect-video">
                    <video
                      src={heroDesktopVideoUrl}
                      poster={heroDesktopPosterUrl || undefined}
                      className="w-full h-full object-cover"
                      controls
                      muted
                    />
                  </div>

                  {/* ═══ اللينكات النهائية على R2 ═══ */}
                  <div className="space-y-2 bg-surface rounded-lg p-3 border border-border">
                    <LinkField label="🔗 لينك الفيديو (R2)" url={heroDesktopVideoUrl} />
                    <LinkField label="🔗 لينك صورة الغلاف (R2)" url={heroDesktopPosterUrl} />
                  </div>

                  <button
                    onClick={handleDeleteDesktop}
                    className="w-full text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-full py-2 text-sm font-medium transition-colors"
                  >
                    🗑️ حذف الفيديو
                  </button>
                </div>
              ) : (
                <div className="aspect-video bg-surface border-2 border-dashed border-border rounded-lg flex items-center justify-center text-text-muted text-sm">
                  لا يوجد فيديو حالي
                </div>
              )}

              {/* رفع جديد */}
              <div className="space-y-2">
                <p className="text-xs text-text-muted">📤 ارفع فيديو جديد هنا</p>
                <input
                  ref={desktopInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleDesktopFileSelect}
                  disabled={desktopUploader.busy || finalizingDesktop || draftSession.available}
                  className="block w-full text-sm text-text-secondary file:ml-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-primary file:text-white hover:file:bg-primary-dark file:cursor-pointer cursor-pointer"
                />

              </div>

              {heroDesktopPosterUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-text-muted">🖼️ فريم الغلاف الحالي</p>
                  <div className="rounded-lg overflow-hidden border border-border aspect-video">
                    <Image
                      src={heroDesktopPosterUrl}
                      alt="فريم الغلاف - اللاب"
                      width={640}
                      height={360}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ═══════════════ فيديو الموبايل ═══════════════ */}
        <div className="bg-surface-raised border border-border rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            📱 فيديو الموبايل (عمودي)
          </h2>

          <MediaUploadProgress kind="video" uploader={mobileUploader} />
          {/* ─── وضع اختيار الفريم (فيديو مؤقت جديد) ─── */}
          {pendingMobile ? (
            <div className="space-y-3 border border-primary/40 rounded-lg p-3 bg-primary/5">
              <p className="text-xs font-medium text-primary">🎯 اختر فريم الغلاف بتحريك السلايدر</p>
              <div className="rounded-lg overflow-hidden border border-border bg-black aspect-[9/16] max-h-80 mx-auto">
                <video
                  ref={mobilePreviewRef}
                  src={pendingMobile.videoUrl}
                  onLoadedMetadata={event => {const duration = event.currentTarget.duration; if (Number.isFinite(duration)) setPendingMobile(previous => previous ? {...previous, duration} : null);}}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                  preload="auto"
                />
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(pendingMobile.duration - 0.1, 0.1)}
                step={0.1}
                value={mobileFrame}
                onChange={(e) => handleMobileFrameChange(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-text-muted">
                <span>0:00</span>
                <span>{mobileFrame.toFixed(1)}s</span>
                <span>{pendingMobile.duration.toFixed(1)}s</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmMobileFrame}
                  disabled={finalizingMobile}
                  className="flex-1 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white py-2 rounded-full text-sm font-bold transition-colors"
                >
                  {finalizingMobile ? "⏳ جاري الاعتماد..." : "✅ اعتماد الفريم ده"}
                </button>
                <button
                  onClick={handleCancelMobilePending}
                  disabled={finalizingMobile}
                  className="px-4 border border-border rounded-full text-sm text-text-secondary hover:bg-surface disabled:opacity-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* المعاينة النهائية المحفوظة */}
              {heroMobileVideoUrl ? (
                <div className="space-y-3">
                  <div className="rounded-lg overflow-hidden border border-border bg-black aspect-[9/16] max-h-80 mx-auto">
                    <video
                      src={heroMobileVideoUrl}
                      poster={heroMobilePosterUrl || undefined}
                      className="w-full h-full object-cover"
                      controls
                      muted
                    />
                  </div>

                  {/* ═══ اللينكات النهائية على R2 ═══ */}
                  <div className="space-y-2 bg-surface rounded-lg p-3 border border-border">
                    <LinkField label="🔗 لينك الفيديو (R2)" url={heroMobileVideoUrl} />
                    <LinkField label="🔗 لينك صورة الغلاف (R2)" url={heroMobilePosterUrl} />
                  </div>

                  <button
                    onClick={handleDeleteMobile}
                    className="w-full text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-full py-2 text-sm font-medium transition-colors"
                  >
                    🗑️ حذف الفيديو
                  </button>
                </div>
              ) : (
                <div className="aspect-[9/16] max-h-80 bg-surface border-2 border-dashed border-border rounded-lg flex items-center justify-center text-text-muted text-sm mx-auto">
                  لا يوجد فيديو حالي
                </div>
              )}

              {/* رفع جديد */}
              <div className="space-y-2">
                <p className="text-xs text-text-muted">📤 ارفع فيديو جديد هنا</p>
                <input
                  ref={mobileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleMobileFileSelect}
                  disabled={mobileUploader.busy || finalizingMobile || draftSession.available}
                  className="block w-full text-sm text-text-secondary file:ml-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-primary file:text-white hover:file:bg-primary-dark file:cursor-pointer cursor-pointer"
                />

              </div>

              {heroMobilePosterUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-text-muted">🖼️ فريم الغلاف الحالي</p>
                  <div className="rounded-lg overflow-hidden border border-border aspect-[9/16] max-h-40 mx-auto">
                    <Image
                      src={heroMobilePosterUrl}
                      alt="فريم الغلاف - الموبايل"
                      width={180}
                      height={320}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="sticky bottom-6 bg-surface-raised border border-border rounded-xl p-4 shadow-lg mt-6">
        <button
          onClick={handleSaveAccounts}
          disabled={saving || desktopUploader.busy || mobileUploader.busy || draftSession.available || !!pendingDesktop || !!pendingMobile}
          className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white py-3 rounded-full font-bold text-lg transition-colors"
        >
          {saving ? "⏳ جاري الحفظ..." : "💾 حفظ الفيديوهات والإعدادات"}
        </button>
      </div>
    </div>
  );
}