"use client";

import { useEffect, useRef, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { app } from "@/lib/firebase";
import { adminFetch } from "@/lib/admin-auth-client";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "@/lib/media/limits.mjs";

import type {MediaPurpose, MediaVariant, MediaResult, MediaJobResponse} from "@/lib/media/types";
export type {MediaPurpose};
export type PreparedVariant = MediaVariant;
export type PreparedMedia = MediaResult;
export interface UploadProgress {
  stage: "idle" | "starting" | "uploading" | "processing" | "ready" | "failed" | "paused" | "needs-file";
  percent: number; fileName?: string; jobId?: string; message?: string; retryable?: boolean; requiresPreparationConfirmation?: boolean;
}
interface SavedUpload {jobId: string; fileName: string; uploaded: boolean; purpose: MediaPurpose}
type JobResponse = MediaJobResponse;
const idle: UploadProgress = {stage: "idle", percent: 0};

export function validateMediaFile(file: Pick<File, "size" | "type">): string | null {
  if (!Number.isFinite(file.size) || file.size <= 0) return "الملف فاضي أو حجمه غير صالح.";
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) return "اختار صورة أو فيديو بصيغة مدعومة.";
  const video = file.type.startsWith("video/");
  if (file.size > (video ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES)) return video ? "حجم الفيديو أكبر من 100 ميجابايت." : "حجم الصورة أكبر من 10 ميجابايت.";
  return null;
}

function abortError() { return new DOMException("توقفت المتابعة", "AbortError"); }
function isAborted(error: unknown) { return error instanceof Error && error.name === "AbortError"; }
function storageKey(uid: string, scope: string) {return `axis-media-upload:v1:${uid}:${scope}`;}
function readSaved(key: string): SavedUpload | null {
  try {
    const item: unknown = JSON.parse(localStorage.getItem(key) || "null");
    if (!item || typeof item !== "object") return null;
    const saved = item as Partial<SavedUpload>;
    return typeof saved.jobId === "string" && typeof saved.fileName === "string" &&
      typeof saved.uploaded === "boolean" && typeof saved.purpose === "string"
      ? saved as SavedUpload : null;
  } catch {return null;}
}
function save(key: string, value: SavedUpload | null) {
  try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key); }
  catch { /* Upload remains usable when browser storage is unavailable. */ }
}
async function jsonRequest<T>(url: string, signal: AbortSignal, body?: object): Promise<T> {
  const response = await adminFetch(url, {
    signal, ...(body === undefined ? {} : {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)}),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "تعذر متابعة تجهيز الملف، حاول مرة أخرى.");
  return data as T;
}
function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {reject(abortError()); return;}
    const stop = () => {clearTimeout(timer); reject(abortError());};
    const timer = setTimeout(() => {signal.removeEventListener("abort", stop); resolve();}, ms);
    signal.addEventListener("abort", stop, {once: true});
  });
}
function uploadFile(file: File, upload: {url: string; fields: Record<string, string>}, signal: AbortSignal, progress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const destination = new URL(upload.url);
    const localFixture = typeof window !== "undefined" && destination.origin === window.location.origin;
    if (!localFixture && (destination.protocol !== "https:" || destination.hostname !== "api.cloudinary.com")) {
      reject(new Error("عنوان رفع الملف غير صالح.")); return;
    }
    if (signal.aborted) {reject(abortError()); return;}
    const body = new FormData();
    for (const [key, value] of Object.entries(upload.fields)) body.append(key, value);
    body.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", upload.url);
    xhr.timeout = 15 * 60 * 1000;
    const abort = () => xhr.abort();
    const finish = (error?: Error) => {
      signal.removeEventListener("abort", abort);
      if (error) reject(error); else resolve();
    };
    signal.addEventListener("abort", abort, {once: true});
    xhr.upload.onprogress = event => {if (event.lengthComputable) progress(Math.round(event.loaded / event.total * 100));};
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? finish() : finish(new Error("تعذر رفع الملف. اختاره مرة أخرى للمحاولة."));
    xhr.onerror = () => finish(new Error("انقطع الاتصال أثناء رفع الملف. اختاره مرة أخرى للمحاولة."));
    xhr.ontimeout = () => finish(new Error("انتهت مهلة رفع الملف. اختاره مرة أخرى للمحاولة."));
    xhr.onabort = () => finish(abortError());
    xhr.send(body);
  });
}

/** Only identifiers are persisted. Tokens, File objects and signed upload fields are never stored. */
export function useMediaUploader(scope: string, purpose: MediaPurpose, onReady?: (media: PreparedMedia) => void | Promise<void>) {
  const [state, setState] = useState<UploadProgress>(idle);
  const operation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const scopeRef = useRef(scope); scopeRef.current = scope;
  const callback = useRef(onReady); callback.current = onReady;
  const pending = useRef<SavedUpload | null>(null);
  const applied = useRef<string | null>(null);

  useEffect(() => {
    operation.current++; controller.current?.abort(); pending.current = null; applied.current = null;
    setState(idle);
    const unsubscribe = onAuthStateChanged(getAuth(app), user => {
      operation.current++; controller.current?.abort(); applied.current = null;
      const saved = user ? readSaved(storageKey(user.uid, scope)) : null;
      pending.current = saved?.purpose === purpose ? saved : null;
      setState(pending.current ? {stage: "paused", percent: 0, fileName: saved!.fileName, jobId: saved!.jobId} : idle);
    });
    return () => {operation.current++; controller.current?.abort(); unsubscribe();};
  }, [scope, purpose]);

  async function run(file?: File, frames: {frameSecondDesktop?: number; frameSecondMobile?: number} = {}, retry = false, restartPreparation = false): Promise<PreparedMedia | null> {
    if (file) {const invalid = validateMediaFile(file); if (invalid) {setState({stage: "failed", percent: 0, fileName: file.name, message: invalid, retryable: false}); return null;}}
    const user = getAuth(app).currentUser;
    if (!user) {setState({stage: "failed", percent: 0, message: "سجّل الدخول أولًا."}); return null;}
    controller.current?.abort();
    const currentOperation = ++operation.current;
    const currentScope = scope;
    const requestController = new AbortController(); controller.current = requestController;
    const {signal} = requestController;
    const active = () => !signal.aborted && currentOperation === operation.current && scopeRef.current === currentScope && getAuth(app).currentUser?.uid === user.uid;
    const check = () => {if (!active()) throw abortError();};
    const key = storageKey(user.uid, currentScope);
    let record = pending.current;
    try {
      if (file) {
        setState({stage: "starting", percent: 0, fileName: file.name});
        const created = await jsonRequest<{jobId: string; upload: {url: string; fields: Record<string, string>}}>("/api/media/uploads", signal, {
          kind: file.type.startsWith("video/") ? "video" : "image", purpose,
          fileName: file.name, bytes: file.size, contentType: file.type, ...frames,
        }); check();
        record = {jobId: created.jobId, fileName: file.name, uploaded: false, purpose};
        pending.current = record; save(key, record); applied.current = null;
        setState({stage: "uploading", percent: 0, fileName: file.name, jobId: record.jobId});
        await uploadFile(file, created.upload, signal, percent => {if (active()) setState(previous => ({...previous, percent}));}); check();
        record = {...record, uploaded: true}; pending.current = record; save(key, record);
      }
      if (!record) throw new Error("اختار الملف لبدء الرفع.");
      const path = `/api/media/jobs/${encodeURIComponent(record.jobId)}`;
      // A provider can receive the file even when its response never reaches the browser.
      // Always inspect that SAME job before deciding the user has to upload again.
      let job = await jsonRequest<JobResponse>(path, signal); check();
      if (job.status === "uploaded" && !record.uploaded) {
        setState({stage: "needs-file", percent: 0, fileName: record.fileName, jobId: record.jobId,
          message: "لسه ما اتأكدش وصول الملف. جرّب استكمال المتابعة، أو اختار الملف مرة أخرى لو الرفع اتوقف."});
        return null;
      }
      if (!record.uploaded) {record = {...record, uploaded: true}; pending.current = record; save(key, record);}
      setState({stage: "processing", percent: 100, fileName: record.fileName, jobId: record.jobId});
      if (retry || job.status === "uploaded") {
        job = await jsonRequest<JobResponse>(`${path}/${retry ? "retry" : "complete"}`, signal,
          restartPreparation ? {restartPreparation: true} : {}); check();
      }
      const started = Date.now();
      while (job.status !== "ready" && job.status !== "failed") {
        if (Date.now() - started > 5 * 60 * 1000) {
          setState({stage: "paused", percent: 100, fileName: record.fileName, jobId: record.jobId, message: "التجهيز مستمر. تقدر ترجع تتابعه من هنا."});
          return null;
        }
        await delay(Math.min(10000, Math.max(2000, job.pollAfterMs || 5000)), signal); check();
        job = await jsonRequest<JobResponse>(path, signal); check();
      }
      if (job.status === "failed") {
        setState({stage: "failed", percent: 100, jobId: record.jobId, fileName: record.fileName, message: job.error || "تعذر تجهيز الملف. النسخة السابقة محفوظة.", retryable: job.retryable === true, requiresPreparationConfirmation: job.requiresPreparationConfirmation === true});
        return null;
      }
      if (!job.result?.url || !job.result.key || !job.result.assetId || !Array.isArray(job.result.variants)) throw new Error("نسخ الملف لسه غير مكتملة.");
      check();
      if (applied.current !== record.jobId) {
        await callback.current?.(job.result); check(); applied.current = record.jobId;
      }
      setState({stage: "ready", percent: 100, fileName: record.fileName, jobId: record.jobId});
      return job.result;
    } catch (error) {
      if (isAborted(error) || !active()) return null;
      setState({stage: "failed", percent: record?.uploaded ? 100 : 0, fileName: file?.name || record?.fileName, jobId: record?.jobId, message: error instanceof Error ? error.message : "تعذر تجهيز الملف.", retryable: record?.uploaded === true});
      return null;
    }
  }
  function cancel() {
    operation.current++; controller.current?.abort();
    setState(previous => ({...previous, stage: pending.current?.uploaded ? "paused" : "needs-file", message: "توقفت المتابعة. النسخة السابقة محفوظة."}));
  }
  function clear() {
    operation.current++; controller.current?.abort();
    const user = getAuth(app).currentUser;
    if (user) save(storageKey(user.uid, scope), null);
    pending.current = null; applied.current = null; setState(idle);
  }
  return {state, upload: (file: File, frames?: {frameSecondDesktop?: number; frameSecondMobile?: number}) => run(file, frames),
    resume: () => run(), retry: (restartPreparation = false) => run(undefined, {}, true, restartPreparation), cancel, clear,
    busy: ["starting", "uploading", "processing"].includes(state.stage)};
}

export type MediaUploader = ReturnType<typeof useMediaUploader>;
export interface MediaDraftRecord<T> {schema: 2; value: T; baseFingerprint: string; updatedAt: number}
export function draftFingerprint(value: unknown): string {
  function normalize(item: unknown): unknown {
    if (item instanceof Date) return item.toISOString();
    if (Array.isArray(item)) return item.map(normalize);
    if (item && typeof item === "object") return Object.fromEntries(Object.entries(item).filter(([,child]) => child !== undefined).sort(([a],[b]) => a.localeCompare(b)).map(([key,child]) => [key,normalize(child)]));
    return item;
  }
  return JSON.stringify(normalize(value)) ?? "null";
}
function draftBase(value: unknown): unknown {
  return value && typeof value === "object" && "expectedBase" in value ? (value as {expectedBase: unknown}).expectedBase : null;
}
export function draftBaseFingerprint(value: unknown): string {
  // Offer view/click counters are not editorial changes and must not invalidate a content draft.
  if (value && typeof value === "object" && "status" in value && "stats" in value) {
    const content = Object.fromEntries(Object.entries(value).filter(([key]) => key !== "stats")); return draftFingerprint(content);
  }
  return draftFingerprint(value);
}
export function createDraftEnvelope<T>(value: T, updatedAt = Date.now()): MediaDraftRecord<T> {
  return {schema: 2, value, baseFingerprint: draftBaseFingerprint(draftBase(value)), updatedAt};
}
export function decodeDraftEnvelope<T>(raw: string | null): MediaDraftRecord<T> | null {
  if (!raw) return null;
  try {
    const record = JSON.parse(raw, (key, item) => {
      if (["createdAt", "startDate", "endDate"].includes(key) && typeof item === "string" && /^\d{4}-\d\d-\d\dT/.test(item)) {
        const date = new Date(item); if (Number.isFinite(date.getTime())) return date;
      }
      return item;
    }) as MediaDraftRecord<T>;
    if (record.schema !== 2 || !record.value || typeof record.value !== "object" || !Number.isFinite(record.updatedAt) ||
      record.baseFingerprint !== draftBaseFingerprint(draftBase(record.value))) return null;
    const value = record.value as Record<string, unknown>;
    if ("editingId" in value && value.editingId !== null && typeof value.editingId !== "string") return null;
    if (typeof value.editingId === "string" && (!value.expectedBase || typeof value.expectedBase !== "object" ||
      !("id" in value.expectedBase) || value.expectedBase.id !== value.editingId)) return null;
    return record;
  } catch {return null;}
}

/** Only dirty drafts are stored. Reload offers an explicit choice; it never applies old values automatically. */
export function useMediaDraft<T>(scope: string, value: T, restore: (draft: T) => void, enabled = true, currentBase?: (draft: T) => unknown) {
  const restoreRef = useRef(restore); restoreRef.current = restore;
  const valueRef = useRef(value); valueRef.current = value;
  const resolverRef = useRef(currentBase); resolverRef.current = currentBase;
  const [owner, setOwner] = useState<string | null>(null);
  const [saved, setSaved] = useState<MediaDraftRecord<T> | null>(null);
  const baseline = useRef(draftFingerprint(value));
  const waitingForChoice = useRef(false);
  const lastWrite = useRef<string | null>(null);
  const keyFor = (uid: string) => `axis-media-draft:v2:${uid}:${scope}`;
  useEffect(() => onAuthStateChanged(getAuth(app), user => {
    setOwner(null); setSaved(null); waitingForChoice.current = false; lastWrite.current = null;
    baseline.current = draftFingerprint(valueRef.current);
    if (!user || !enabled) return;
    let record: MediaDraftRecord<T> | null = null;
    try {record = decodeDraftEnvelope<T>(localStorage.getItem(keyFor(user.uid)));} catch { /* optional recovery */ }
    waitingForChoice.current = !!record; setSaved(record); setOwner(user.uid);
  }), [scope, enabled]);
  const serialized = draftFingerprint(value);
  const dirty = serialized !== baseline.current;
  useEffect(() => {
    if (!enabled || !owner || getAuth(app).currentUser?.uid !== owner || waitingForChoice.current || !dirty || lastWrite.current === serialized) return;
    try {localStorage.setItem(keyFor(owner), JSON.stringify(createDraftEnvelope(value))); lastWrite.current = serialized;} catch { /* optional recovery */ }
  }, [owner, scope, enabled, dirty, serialized, value]);
  const conflict = !!saved && saved.baseFingerprint !== draftBaseFingerprint(resolverRef.current ? resolverRef.current(saved.value) : draftBase(value));
  function begin(nextValue: T = valueRef.current) {
    const user = getAuth(app).currentUser;
    if (user) {try {localStorage.removeItem(keyFor(user.uid));} catch { /* optional recovery */ }}
    baseline.current = draftFingerprint(nextValue); lastWrite.current = null; waitingForChoice.current = false; setSaved(null);
  }
  function restoreDraft() {
    if (!saved || conflict || !owner || getAuth(app).currentUser?.uid !== owner) return;
    waitingForChoice.current = false; setSaved(null); restoreRef.current(saved.value);
  }
  return {available: !!saved, conflict, dirty, restore: restoreDraft, discard: () => begin(), begin};
}
export type MediaDraftSession = {available: boolean; conflict: boolean; dirty: boolean; restore(): void; discard(): void};
export function mediaVariant(media: PreparedMedia, role: "mobile" | "desktop") {
  const videos = media.variants.filter(variant => variant.role === role);
  return videos[0] || media.variants.find(variant => variant.role === "desktop") || {url: media.url, key: media.key};
}
