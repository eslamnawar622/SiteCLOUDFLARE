import { randomUUID } from 'node:crypto';
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MAX_VIDEO_DURATION_SECONDS } from './limits.mjs';
import type { JobStore, MediaJobResponse, MediaProcessor, MediaResult, MediaUploadInput, StoredMediaJob, VersionedJob } from './types';

export const PIPELINE_VERSION = 1;
export const POLL_MS = 5000;
export const LEASE_MS = 90_000;
export class MediaError extends Error {
  constructor(public readonly code: string, public readonly status: number, message: string, public readonly retryable = false) { super(message); }
}
export class MediaConflict extends MediaError {
  constructor() { super('conflict', 409, 'الملف قيد التجهيز بالفعل، حاول بعد لحظات', true); }
}
export function validJobId(id: string): boolean { return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id); }
export function validateUpload(value: unknown): MediaUploadInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new MediaError('input', 400, 'بيانات الملف غير صالحة');
  const v = value as Record<string, unknown>;
  const kind = v.kind;
  const purpose = v.purpose;
  if (!['image', 'video'].includes(String(kind)) || !['project', 'product', 'offer', 'hero', 'site-image'].includes(String(purpose))) throw new MediaError('input', 400, 'نوع الملف أو مكانه غير صالح');
  if (kind === 'video' && purpose !== 'offer' && purpose !== 'hero') throw new MediaError('input', 400, 'الفيديو متاح للواجهة والعروض');
  const allowed = kind === 'image' ? ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] : ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'];
  if (typeof v.contentType !== 'string' || !allowed.includes(v.contentType)) throw new MediaError('type', 400, 'صيغة الملف غير مدعومة');
  const max = kind === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (typeof v.bytes !== 'number' || !Number.isSafeInteger(v.bytes) || v.bytes < 1 || v.bytes > max) throw new MediaError('size', 400, kind === 'image' ? 'أقصى حجم للصورة 10 ميجابايت' : 'أقصى حجم للفيديو 100 ميجابايت');
  if (typeof v.fileName !== 'string' || v.fileName.length > 200 || !v.fileName.trim() || /[\x00-\x1f/\\]/.test(v.fileName)) throw new MediaError('name', 400, 'اسم الملف غير صالح');
  const result: MediaUploadInput = {kind: kind as MediaUploadInput['kind'], purpose: purpose as MediaUploadInput['purpose'], fileName: v.fileName, bytes: v.bytes, contentType: v.contentType};
  for (const field of ['frameSecondDesktop', 'frameSecondMobile'] as const) {
    const frame = v[field];
    if (frame !== undefined) {
      if (typeof frame !== 'number' || !Number.isFinite(frame) || frame < 0 || frame > MAX_VIDEO_DURATION_SECONDS) throw new MediaError('frame', 400, 'ثانية صورة الغلاف غير صالحة');
      result[field] = Math.round(frame * 10) / 10;
    }
  }
  return result;
}
function safeFailure(error: unknown): MediaError {
  if (error instanceof MediaError) return error;
  return new MediaError('processing', 503, 'تعذر تجهيز الملف الآن. الملف الأصلي محفوظ ويمكن إعادة المحاولة', true);
}
function providerIdentity(asset: {identity?: string; etag?: string}): string { return asset.identity ?? (asset.etag ? `etag:${asset.etag}` : ''); }
function response(job: StoredMediaJob): MediaJobResponse {
  return {
    jobId: job.id, status: job.state, pollAfterMs: POLL_MS,
    progress: {completed: (job.originalCopy ? 1 : 0) + Object.keys(job.copied).length, total: 1 + job.specs.length},
    ...(job.result ? {result: job.result} : {}),
    ...(job.error ? {error: job.error, retryable: job.retryable === true} : {}),
    ...(job.requiresPreparationConfirmation ? {requiresPreparationConfirmation: true} : {}),
  };
}
function makeResult(job: StoredMediaJob): MediaResult {
  const variants = job.specs.map(spec => job.copied[spec.id]);
  if (variants.some(v => !v || v.bytes < 1)) throw new MediaError('incomplete', 503, 'لم يكتمل تجهيز جميع نسخ الملف', true);
  const main = job.input.kind === 'video'
    ? variants.find(v => v.role === 'desktop')
    : variants.filter(v => v.role === 'image').sort((a, b) => b.width - a.width)[0];
  if (!main) throw new MediaError('incomplete', 503, 'نسخة العرض غير متاحة', true);
  const desktop = variants.find(v => v.role === 'posterDesktop');
  const mobile = variants.find(v => v.role === 'posterMobile');
  return {
    assetId: job.id, url: main.url, key: main.key, variants,
    ...(desktop ? {posterUrlDesktop: desktop.url, posterKeyDesktop: desktop.key} : {}),
    ...(mobile ? {posterUrlMobile: mobile.url, posterKeyMobile: mobile.key} : {}),
  };
}

/** Every external operation is fenced by a private R2 ETag lease. Publication
 * requires the original and every ready derivative to exist; no CMS write or
 * deletion is performed by this engine. Preparation follows actual decoded
 * source validation and a durable intent. Deterministic transformations allow
 * ambiguous provider-call recovery without changing the rendition identity. */
export class MediaJobs {
  constructor(private readonly store: JobStore, private readonly processor: MediaProcessor, private readonly now = () => Date.now()) {}
  async create(owner: string, raw: unknown): Promise<MediaJobResponse> {
    if (!owner) throw new MediaError('owner', 401, 'تسجيل الدخول مطلوب');
    const input = validateUpload(raw);
    await this.processor.assertQuota();
    const id = randomUUID();
    const time = this.now();
    const job: StoredMediaJob = {schema: 1, id, owner, input, state: 'uploaded', createdAt: time, updatedAt: time, deadlineAt: time + 30 * 60 * 1000, nextCheckAt: 0, attempts: 0, specs: this.processor.specifications(input), providerPublicId: `axis-site/pipeline-v${PIPELINE_VERSION}/${id}`, copied: {}};
    const upload = this.processor.authorize(job);
    await this.store.write(job, null);
    return {...response(job), upload};
  }
  private async owned(id: string, owner: string | null): Promise<VersionedJob> {
    if (!validJobId(id)) throw new MediaError('missing', 404, 'الملف غير موجود');
    const found = await this.store.read(id);
    if (!found || (owner !== null && found.job.owner !== owner)) throw new MediaError('missing', 404, 'الملف غير موجود');
    return found;
  }
  async get(id: string, owner: string): Promise<MediaJobResponse> {
    const found = await this.owned(id, owner);
    if (found.job.state !== 'processing' && found.job.state !== 'uploaded') return response(found.job);
    return this.advance(found);
  }
  async complete(id: string, owner: string): Promise<MediaJobResponse> {
    const found = await this.owned(id, owner);
    if (found.job.state === 'ready' || found.job.state === 'failed') return response(found.job);
    if (found.job.state === 'uploaded') {
      const next = {...found.job, state: 'processing' as const, updatedAt: this.now()};
      found.etag = await this.store.write(next, found.etag);
      found.job = next;
    }
    return this.advance(found);
  }
  async retry(id: string, owner: string, options: {restartPreparation?: boolean} = {}): Promise<MediaJobResponse> {
    const found = await this.owned(id, owner);
    if (found.job.state !== 'failed') return response(found.job);
    let lateReady = false;
    if (options.restartPreparation && !found.job.requiresPreparationConfirmation) throw new MediaError('restart', 409, 'لا يلزم إعادة تجهيز هذا الملف');
    if (found.job.requiresPreparationConfirmation) {
      const inspected = await this.processor.inspect(found.job);
      if (!inspected) throw new MediaError('source_missing', 409, 'نسخة المعالجة غير متاحة. الأصل محفوظ ويلزم مراجعة التجهيز');
      if (found.job.source && (providerIdentity(found.job.source) !== providerIdentity(inspected.original) || found.job.source.version !== inspected.original.version)) throw new MediaError('source_changed', 409, 'تغير الملف الأصلي أثناء التجهيز، اختر الملف من جديد');
      found.job.providerVariants = inspected.variants;
      lateReady = inspected.variants.length === found.job.specs.length;
      if (!lateReady && !options.restartPreparation) {
        found.job.nextCheckAt = this.now() + 300_000;
        await this.store.write(found.job, found.etag);
        return response(found.job);
      }
    }
    if (!found.job.retryable && !found.job.requiresPreparationConfirmation) throw new MediaError('retry', 409, 'الملف غير صالح للتجهيز، اختر ملفًا جديدًا');
    if (found.job.attempts >= 5 && !lateReady) throw new MediaError('attempts', 429, 'توقف التجهيز بعد عدة محاولات. حاول لاحقًا أو تواصل مع الدعم');
    const job = {...found.job, state: 'processing' as const, nextCheckAt: 0, updatedAt: this.now(), deadlineAt: this.now() + 30 * 60 * 1000};
    if (options.restartPreparation && !lateReady) delete job.preparation;
    delete job.error; delete job.retryable; delete job.lease; delete job.requiresPreparationConfirmation;
    const etag = await this.store.write(job, found.etag);
    return this.advance({job, etag});
  }
  /** Callable only after a provider signature and stored public-ID binding were verified. */
  async notified(id: string): Promise<MediaJobResponse> {
    const found = await this.owned(id, null);
    if (found.job.state === 'ready') return response(found.job);
    if (found.job.state === 'failed') {
      if (found.job.requiresPreparationConfirmation && found.job.nextCheckAt <= this.now()) return this.retry(id, found.job.owner);
      if (found.job.retryable && found.job.attempts < 5 && this.now() - found.job.updatedAt >= 60_000) return this.retry(id, found.job.owner);
      return response(found.job);
    }
    if (found.job.state === 'uploaded') {
      const job = {...found.job, state: 'processing' as const, updatedAt: this.now()};
      found.etag = await this.store.write(job, found.etag); found.job = job;
    }
    return this.advance(found, true);
  }
  private async advance(found: VersionedJob, forceCheck = false): Promise<MediaJobResponse> {
    const now = this.now();
    if ((!forceCheck && found.job.nextCheckAt > now) || (found.job.lease && found.job.lease.until > now)) return response(found.job);
    const token = randomUUID();
    let job: StoredMediaJob = {...found.job, lease: {token, until: now + LEASE_MS}, updatedAt: now};
    let etag: string;
    try { etag = await this.store.write(job, found.etag); }
    catch (e) { if (e instanceof MediaConflict) return response((await this.owned(job.id, job.owner)).job); throw e; }
    let preparing = false;
    try {
      const inspected = job.source && job.providerVariants?.length === job.specs.length
        ? {original: job.source, variants: job.providerVariants}
        : await this.processor.inspect(job);
      if (!inspected) {
        if (now - job.createdAt > 24 * 60 * 60 * 1000) throw new MediaError('incomplete', 409, 'الرفع لم يكتمل. اختر الملف مرة أخرى');
      } else {
        job.state = 'processing';
        if (job.source && (providerIdentity(job.source) !== providerIdentity(inspected.original) || job.source.version !== inspected.original.version)) throw new MediaError('source_changed', 409, 'تغير الملف الأصلي أثناء التجهيز، اختر الملف من جديد');
        job = {...job, source: inspected.original};
        if (inspected.variants.length === job.specs.length) job.providerVariants = inspected.variants;
        if (!job.originalCopy) {
          job.originalCopy = await this.processor.copyOriginal(job, inspected.original);
        } else if (inspected.variants.length < job.specs.length && !job.preparation) {
          job.preparation = {requestedAt: now, lastAttemptAt: now, attempts: 1};
          // Persist intent before the external request. A crash or timeout is
          // reconciled from provider state. Never silently resubmit an
          // ambiguous eager request: Cloudinary can bill explicit calls again.
          etag = await this.store.write(job, etag);
          preparing = true;
          await this.processor.prepare(job);
          preparing = false;
        } else {
          const next = job.specs.find(spec => !job.copied[spec.id]);
          if (next) {
            const asset = inspected.variants.find(v => v.id === next.id);
            if (asset) job.copied = {...job.copied, [next.id]: await this.processor.copyVariant(job, next, asset)};
          }
        }
        if (job.originalCopy && job.specs.every(spec => !!job.copied[spec.id])) {
          if (!(await this.processor.verifyCopies(job))) throw new MediaError('verify', 503, 'لم يتأكد حفظ جميع الملفات. سنعيد التحقق', true);
          job = {...job, state: 'ready', result: makeResult(job)};
        } else if (now > job.deadlineAt) {
          throw new MediaError('timeout', 503, 'التجهيز يستغرق وقتًا أطول من المعتاد. الملف محفوظ ويمكن إعادة المحاولة', true);
        }
      }
      job.nextCheckAt = now + POLL_MS; job.updatedAt = this.now(); delete job.lease;
      await this.store.write(job, etag);
      return response(job);
    } catch (e) {
      // A lost lease/ETag must never acknowledge work or overwrite a newer job.
      if (e instanceof MediaConflict) return response((await this.owned(job.id, job.owner)).job);
      const failure = safeFailure(e);
      // These failures are known to occur before a provider encode is accepted.
      // An ambiguous timeout keeps its intent and can never silently re-encode.
      if (preparing && ['quota', 'provider_unavailable', 'preparation_rejected'].includes(failure.code)) delete job.preparation;
      const confirmation = failure.code === 'timeout' && !!job.preparation && job.providerVariants?.length !== job.specs.length;
      job = {...job, state: 'failed', attempts: job.attempts + 1, error: confirmation ? 'تعذر تأكيد اكتمال المعالجة. الأصل محفوظ؛ إعادة التجهيز تحتاج تأكيدك وقد تستهلك رصيدًا إضافيًا' : failure.message, retryable: confirmation ? false : failure.retryable, updatedAt: this.now(), ...(confirmation ? {requiresPreparationConfirmation: true} : {})};
      delete job.lease;
      try { await this.store.write(job, etag); }
      catch (saveError) { if (saveError instanceof MediaConflict) return response((await this.owned(job.id, job.owner)).job); throw saveError; }
      return response(job);
    }
  }
}
