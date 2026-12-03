"use client";

import type { MediaUploader, MediaDraftSession } from "@/lib/media-upload-client";

export function MediaDraftRecovery({draft}: {draft: MediaDraftSession}) {
  if (!draft.available) return null;
  return <section className="my-4 rounded-lg border border-border bg-surface p-4 text-sm" aria-label="مسودة محفوظة">
    <p className="font-medium text-text-primary">فيه مسودة غير محفوظة من زيارتك السابقة.</p>
    <p className="mt-1 text-text-secondary">{draft.conflict ? "المحتوى اتغير على الموقع بعد بداية المسودة. تجاهلها وابدأ من النسخة الحالية عشان ما تستبدلش تغيير أحدث." : "اختار استرجاعها أو تجاهلها. الموقع الحالي لم يتغير."}</p>
    <div className="mt-3 flex gap-4">
      <button type="button" disabled={draft.conflict} className="underline text-primary disabled:opacity-50" onClick={draft.restore}>استرجاع المسودة</button>
      <button type="button" className="underline text-text-secondary" onClick={draft.discard}>تجاهل المسودة</button>
    </div>
  </section>;
}

export default function MediaUploadProgress({uploader, kind}: {uploader: MediaUploader; kind?: "image" | "video"}) {
  const {state, busy} = uploader;
  const limitLabel = kind === "video" ? "فيديو حتى 100 ميجابايت و3 دقائق." : kind === "image" ? "صورة حتى 10 ميجابايت و25 ميجابكسل." : "";
  if (state.stage === "idle") return limitLabel ? <p className="mt-2 text-xs text-text-secondary">{limitLabel}</p> : null;
  const label = {
    idle: "", starting: "جاري تجهيز الرفع…", uploading: "جاري رفع الملف…",
    processing: "جاري تجهيز نسخ سريعة للعرض…", ready: "الملف جاهز. احفظ التغييرات لنشره.",
    failed: "تعذر تجهيز الملف", paused: "تقدر تستكمل متابعة تجهيز الملف.",
    "needs-file": "اختار الملف مرة أخرى لاستكمال الرفع.",
  }[state.stage];
  return <section className="my-3 rounded-lg border border-border bg-surface p-3 text-sm" aria-label="حالة تجهيز الملف">
    {limitLabel && <p className="mb-2 text-xs text-text-secondary">{limitLabel}</p>}
    <div role={state.stage === "failed" ? "alert" : "status"} aria-live="polite">
      <p className="font-medium text-text-primary">{label}</p>
      {state.fileName && <p className="break-all text-xs text-text-secondary mt-1">{state.fileName}</p>}
      {state.message && <p className="mt-1 text-text-secondary">{state.message}</p>}
      {state.stage === "uploading" && <><progress className="w-full mt-2" value={state.percent} max={100} aria-label="تقدم رفع الملف" /><span>{state.percent}%</span></>}
    </div>
    <div className="mt-2 flex flex-wrap gap-3">
      {busy && <button type="button" className="underline text-text-primary" onClick={uploader.cancel}>إيقاف المتابعة</button>}
      {["paused", "needs-file"].includes(state.stage) && <button type="button" className="underline text-primary" onClick={() => void uploader.resume()}>استكمال المتابعة</button>}
      {state.stage === "failed" && state.retryable && <button type="button" className="underline text-primary" onClick={() => void uploader.retry()}>إعادة المحاولة</button>}
      {state.stage === "failed" && state.requiresPreparationConfirmation && <button type="button" className="underline text-primary" onClick={() => {
        if (window.confirm("الطلب السابق لتجهيز الملف لم يتأكد اكتماله. إعادة التجهيز ممكن تستهلك رصيد معالجة إضافي. موافق تعيد تجهيز النسخ الناقصة؟")) void uploader.retry(true);
      }}>إعادة تجهيز النسخ الناقصة</button>}
      {!busy && state.stage !== "ready" && <button type="button" className="underline text-text-secondary" onClick={uploader.clear}>تجاهل المحاولة</button>}
    </div>
  </section>;
}
