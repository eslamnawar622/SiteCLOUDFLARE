import { createHash, timingSafeEqual } from 'node:crypto';
import { Readable, Transform } from 'node:stream';
import { v2 as cloudinary } from 'cloudinary';
import type { TransformationOptions } from 'cloudinary';
import { Upload } from '@aws-sdk/lib-storage';
import type { S3Client } from '@aws-sdk/client-s3';
import type { MediaProcessor, MediaUploadInput, ProviderAsset, ProviderInspection, StoredMediaJob, UploadAuthorization, VariantSpec } from './types';
import { MediaError } from './engine';
import { objectMatches } from './storage';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MAX_IMAGE_PIXELS, MAX_VIDEO_DURATION_SECONDS } from './limits.mjs';

type JsonRecord = Record<string, unknown>;
function record(value: unknown): JsonRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new MediaError('provider_response', 503, 'تعذر قراءة رد خدمة التجهيز', true);
  return value as JsonRecord;
}
function positive(value: unknown): number { return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0; }
function providerStatus(error: unknown): number | undefined {
  const e = error && typeof error === 'object' ? error as {http_code?: number; error?: {http_code?: number}} : {};
  return e.http_code ?? e.error?.http_code;
}
const quotaCache = new Map<string, {until: number; available: number}>();
interface ProviderConfig { cloud_name: string; api_key: string; api_secret: string; secure: true; }
function config(): ProviderConfig {
  const cloud_name = process.env.NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_HERO_API_KEY;
  const api_secret = process.env.CLOUDINARY_HERO_API_SECRET;
  if (!cloud_name || !api_key || !api_secret || !/^[a-zA-Z0-9_-]+$/.test(cloud_name)) throw new MediaError('configuration', 503, 'خدمة تجهيز الملفات غير مفعلة بعد');
  return {cloud_name, api_key, api_secret, secure: true};
}
function transformation(options: TransformationOptions): string { return cloudinary.utils.generate_transformation_string(structuredClone(options)); }
export function mediaSpecifications(input: MediaUploadInput): VariantSpec[] {
  if (input.kind === 'image') {
    const images: VariantSpec[] = [480, 960, 1600, 2400].map(width => ({id: `image-${width}`, role: 'image', maxWidth: width, format: 'webp', transformation: transformation({crop: 'limit', width, quality: 'auto:good'})}));
    const format = input.contentType === 'image/jpeg' ? 'jpg' : 'png';
    return [...images, {id: 'fallback', role: 'fallback', maxWidth: 1600, format, transformation: transformation({crop: 'limit', width: 1600, quality: 'auto:good'})}];
  }
  return [
    {id: 'mobile', role: 'mobile', maxWidth: 1280, maxHeight: 720, format: 'mp4', transformation: transformation({crop: 'limit', width: 1280, height: 720, video_codec: 'h264', quality: 'auto:good'})},
    {id: 'desktop', role: 'desktop', maxWidth: 1920, maxHeight: 1080, format: 'mp4', transformation: transformation({crop: 'limit', width: 1920, height: 1080, video_codec: 'h264', quality: 'auto:good'})},
    {id: 'posterDesktop', role: 'posterDesktop', maxWidth: 1600, format: 'jpg', transformation: transformation({crop: 'limit', width: 1600, start_offset: input.frameSecondDesktop ?? 0, quality: 'auto:good'})},
    {id: 'posterMobile', role: 'posterMobile', maxWidth: 720, format: 'jpg', transformation: transformation({crop: 'limit', width: 720, start_offset: input.frameSecondMobile ?? 0, quality: 'auto:good'})},
  ];
}
function assetInfo(r: JsonRecord): ProviderAsset {
  const version = positive(r.version); const bytes = positive(r.bytes);
  const width = positive(r.width); const height = positive(r.height);
  const assetId = typeof r.asset_id === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(r.asset_id) ? r.asset_id : undefined;
  const etag = typeof r.etag === 'string' && r.etag ? r.etag : undefined;
  const identity = assetId ? `asset:${assetId}:v${version}` : etag ? `etag:${etag}` : undefined;
  if (!version || !bytes || !width || !height || typeof r.format !== 'string' || !identity) throw new MediaError('provider_response', 503, 'بيانات الملف المستلم غير مكتملة', true);
  return {version, bytes, width, height, format: r.format, identity, ...(etag ? {etag} : {}), ...(typeof r.duration === 'number' ? {duration: r.duration} : {})};
}
export function validateOriginal(job: StoredMediaJob, resource: JsonRecord): ProviderAsset {
  if (resource.public_id !== job.providerPublicId || resource.resource_type !== job.input.kind || resource.type !== 'authenticated') throw new MediaError('provider_identity', 409, 'هوية الملف المستلم لا تطابق طلب الرفع');
  const asset = assetInfo(resource);
  const formats = job.input.kind === 'image' ? ['jpg', 'jpeg', 'png', 'webp', 'avif'] : ['mp4', 'mov', 'webm', 'm4v'];
  const declaredFormats: Record<string, string[]> = {'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'image/webp': ['webp'], 'image/avif': ['avif'], 'video/mp4': ['mp4'], 'video/quicktime': ['mov'], 'video/webm': ['webm'], 'video/x-m4v': ['m4v']};
  const max = job.input.kind === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  const pixels = job.input.kind === 'image' ? MAX_IMAGE_PIXELS : 60_000_000;
  if (!formats.includes(asset.format) || !declaredFormats[job.input.contentType]?.includes(asset.format) || asset.bytes !== job.input.bytes || asset.bytes > max || asset.width * asset.height > pixels || asset.width > 16000 || asset.height > 16000) throw new MediaError('asset_invalid', 400, 'محتوى الملف أو حجمه لا يطابق طلب الرفع');
  if (job.input.kind === 'video' && (asset.duration === undefined || !Number.isFinite(asset.duration) || asset.duration <= 0)) throw new MediaError('provider_metadata', 503, 'بيانات مدة الفيديو غير متاحة بعد، يمكن إعادة التحقق', true);
  if (job.input.kind === 'video' && (asset.duration ?? 0) > MAX_VIDEO_DURATION_SECONDS) throw new MediaError('duration', 400, 'أقصى مدة للفيديو 3 دقائق');
  if (job.input.kind === 'video' && [job.input.frameSecondDesktop ?? 0, job.input.frameSecondMobile ?? 0].some(frame => frame >= (asset.duration ?? 0))) throw new MediaError('frame', 400, 'ثانية صورة الغلاف تقع خارج مدة الفيديو');
  if (job.input.kind === 'image' && positive(resource.pages) > 1) throw new MediaError('animated', 400, 'استخدم صورة ثابتة بدل الصورة المتحركة');
  return asset;
}

export class CloudinaryR2Processor implements MediaProcessor {
  private readonly cfg = config();
  constructor(private readonly client: S3Client, private readonly privateBucket: string, private readonly publicBucket: string, private readonly publicBase: string) {}
  specifications(input: MediaUploadInput): VariantSpec[] { return mediaSpecifications(input); }
  async assertQuota(): Promise<void> {
    try {
      const reserve = Number(process.env.MEDIA_CREDIT_RESERVE ?? '1');
      if (!Number.isFinite(reserve) || reserve < 0) throw new MediaError('configuration', 503, 'إعدادات حد الاستخدام غير صالحة');
      const cached = quotaCache.get(this.cfg.cloud_name);
      if (cached && cached.until > Date.now()) {
        if (cached.available < reserve) throw new MediaError('quota', 429, 'التجهيز متوقف مؤقتًا بسبب حد الاستخدام؛ الملفات المنشورة مستمرة في العمل', true);
        return;
      }
      const usage = record(await cloudinary.api.usage({...this.cfg, timeout: 10_000}));
      const credits = record(usage.credits);
      const used = typeof credits.usage === 'number' ? credits.usage : NaN;
      const limit = positive(credits.limit);
      if (!Number.isFinite(used) || !limit || !Number.isFinite(reserve) || reserve < 0 || limit - used < reserve) throw new MediaError('quota', 429, 'التجهيز متوقف مؤقتًا بسبب حد الاستخدام؛ الملفات المنشورة مستمرة في العمل', true);
      quotaCache.set(this.cfg.cloud_name, {until: Date.now() + 30_000, available: limit - used});
    } catch (e) {
      if (e instanceof MediaError) throw e;
      throw new MediaError('provider_unavailable', 503, 'خدمة التجهيز غير متاحة الآن؛ الملفات المنشورة مستمرة في العمل', true);
    }
  }
  authorize(job: StoredMediaJob): UploadAuthorization {
    const params: Record<string, string> = {
      timestamp: String(Math.floor(Date.now() / 1000)), public_id: job.providerPublicId,
      type: 'authenticated', overwrite: 'false',
      allowed_formats: job.input.kind === 'image' ? 'jpg,jpeg,png,webp,avif' : 'mp4,mov,webm,m4v',
    };
    const callback = process.env.MEDIA_CALLBACK_BASE_URL;
    if (callback) {
      const url = new URL(callback);
      if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new MediaError('configuration', 503, 'عنوان إشعارات المعالجة غير صالح');
      params.notification_url = `${url.origin}/api/media/webhook`;
    }
    const signature = cloudinary.utils.api_sign_request(params, this.cfg.api_secret);
    return {url: `https://api.cloudinary.com/v1_1/${this.cfg.cloud_name}/${job.input.kind}/upload`, fields: {...params, api_key: this.cfg.api_key, signature}};
  }
  async prepare(job: StoredMediaJob): Promise<void> {
    if (!job.source || !job.originalCopy) throw new MediaError('source_unverified', 409, 'الملف الأصلي لم يتحقق حفظه بعد');
    await this.assertQuota();
    const callback = process.env.MEDIA_CALLBACK_BASE_URL;
    const notification = callback ? new URL('/api/media/webhook', callback).href : undefined;
    try {
      await cloudinary.uploader.explicit(job.providerPublicId, {
        ...this.cfg, resource_type: job.input.kind, type: 'authenticated',
        eager: job.specs.filter(spec => !job.providerVariants?.some(variant => variant.id === spec.id)).map(spec => ({raw_transformation: spec.transformation, format: spec.format})),
        eager_async: true, ...(notification ? {eager_notification_url: notification} : {}), timeout: 15_000,
      });
    } catch (error) {
      const status = providerStatus(error);
      if (status === 429) throw new MediaError('quota', 429, 'التجهيز ينتظر تجدد حد الاستخدام؛ الملفات المنشورة تعمل كالمعتاد', true);
      if (status === 400 || status === 401 || status === 403) throw new MediaError('preparation_rejected', 503, 'رفضت خدمة التجهيز الطلب. يلزم مراجعة الإعدادات قبل إعادة المحاولة', false);
      throw new MediaError('preparation_pending', 503, 'تعذر تأكيد بدء التجهيز؛ سنراجع حالة الملف قبل إعادة المحاولة', true);
    }
  }
  async inspect(job: StoredMediaJob): Promise<ProviderInspection | null> {
    let resource: JsonRecord;
    try { resource = record(await cloudinary.api.resource(job.providerPublicId, {...this.cfg, resource_type: job.input.kind, type: 'authenticated', media_metadata: true, max_results: 100, timeout: 10_000})); }
    catch (e) { if (providerStatus(e) === 404) return null; throw new MediaError('provider_unavailable', 503, 'تعذر متابعة تجهيز الملف، يمكن إعادة المحاولة', true); }
    const original = validateOriginal(job, resource);
    const derived = Array.isArray(resource.derived) ? resource.derived.map(record) : [];
    const variants = job.specs.flatMap(spec => {
      const d = derived.find(d => (d.transformation === spec.transformation || d.raw_transformation === spec.transformation || d.transformation === `${spec.transformation}/${spec.format}`) && d.format === spec.format && positive(d.bytes) > 0);
      if (!d) return [];
      const scale = Math.min(1, spec.maxWidth / original.width, spec.maxHeight ? spec.maxHeight / original.height : 1);
      return [{...original, id: spec.id, format: spec.format, bytes: positive(d.bytes), width: positive(d.width) || Math.max(1, Math.round(original.width * scale)), height: positive(d.height) || Math.max(1, Math.round(original.height * scale))}];
    });
    return {original, variants};
  }
  private sourceUrl(job: StoredMediaJob, source: ProviderAsset, spec?: VariantSpec): string {
    const url = cloudinary.utils.url(job.providerPublicId, {...this.cfg, resource_type: job.input.kind, type: 'authenticated', version: source.version, format: spec?.format ?? source.format, sign_url: true, ...(spec ? {raw_transformation: spec.transformation} : {})});
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.startsWith(`/${this.cfg.cloud_name}/`)) throw new MediaError('provider_url', 503, 'تعذر الوصول إلى الملف المجهز', true);
    return url;
  }
  private async copy(job: StoredMediaJob, bucket: string, key: string, source: ProviderAsset, spec?: VariantSpec): Promise<{key: string; bytes: number; sha256: string}> {
    const signal = AbortSignal.timeout(55_000);
    const response = await fetch(this.sourceUrl(job, source, spec), {signal, redirect: 'error', cache: 'no-store'});
    if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith(spec?.format === 'mp4' ? 'video/' : job.input.kind === 'video' && !spec ? 'video/' : 'image/')) throw new MediaError('copy', 503, 'تعذر نسخ الملف المجهز، يمكن إعادة المحاولة', true);
    const stated = Number(response.headers.get('content-length'));
    if (stated && stated !== source.bytes) throw new MediaError('copy_size', 503, 'حجم النسخة المجهزة غير مطابق، يمكن إعادة المحاولة', true);
    const hash = createHash('sha256'); let count = 0;
    const meter = new Transform({transform(chunk: Buffer, _encoding, done) {
      count += chunk.length;
      if (count > source.bytes || count > MAX_VIDEO_BYTES) { done(new MediaError('copy_size', 503, 'حجم النسخة المجهزة غير مطابق', true)); return; }
      hash.update(chunk); done(null, chunk);
    }});
    // Web-stream conversion is bounded by backpressure; no entire-video Buffer.
    const readable = Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]);
    readable.on('error', error => meter.destroy(error)); readable.pipe(meter);
    const upload = new Upload({client: this.client, queueSize: 1, partSize: 5 * 1024 * 1024, leavePartsOnError: false, params: {Bucket: bucket, Key: key, Body: meter, ContentType: response.headers.get('content-type')!, CacheControl: spec ? 'public, max-age=31536000, immutable' : 'private, no-store', Metadata: {'media-job': job.id, 'provider-source': source.identity ?? `etag:${source.etag ?? ''}`}}});
    const abort = () => { readable.destroy(); meter.destroy(); void upload.abort().catch(() => {}); };
    signal.addEventListener('abort', abort, {once: true});
    try {
      await upload.done();
      if (count !== source.bytes || !(await objectMatches(this.client, bucket, key, count, job.id, signal))) throw new MediaError('copy_verify', 503, 'تعذر التأكد من حفظ النسخة المجهزة', true);
      const sha256 = hash.digest('hex');
      const saved = await this.client.send(new GetObjectCommand({Bucket: bucket, Key: key}), {abortSignal: signal});
      if (!saved.Body || saved.ContentLength !== count) throw new MediaError('copy_verify', 503, 'تعذر التأكد من حفظ النسخة المجهزة', true);
      const storedHash = createHash('sha256'); let storedBytes = 0;
      const reader = saved.Body.transformToWebStream().getReader();
      const abortRead = () => { void reader.cancel().catch(() => {}); };
      signal.addEventListener('abort', abortRead, {once: true});
      try {
        while (true) {
          const {done, value} = await reader.read(); if (done) break;
          storedBytes += value.byteLength;
          if (storedBytes > count) { await reader.cancel(); throw new MediaError('copy_verify', 503, 'تعذر التأكد من حفظ النسخة المجهزة', true); }
          storedHash.update(value);
        }
      } finally { signal.removeEventListener('abort', abortRead); reader.releaseLock(); }
      if (signal.aborted) throw new MediaError('copy_timeout', 503, 'استغرق حفظ النسخة وقتًا طويلًا. يمكن إعادة المحاولة', true);
      if (storedBytes !== count || storedHash.digest('hex') !== sha256) throw new MediaError('copy_verify', 503, 'تعذر التأكد من سلامة النسخة المجهزة', true);
      return {key, bytes: count, sha256};
    } finally { signal.removeEventListener('abort', abort); readable.destroy(); meter.destroy(); }
  }
  copyOriginal(job: StoredMediaJob, source: ProviderAsset) { return this.copy(job, this.privateBucket, `originals/v1/${job.id}/source.${source.format}`, source); }
  async copyVariant(job: StoredMediaJob, spec: VariantSpec, asset: ProviderAsset) {
    const key = `media/v1/${job.id}/${spec.id}.${spec.format}`;
    const copied = await this.copy(job, this.publicBucket, key, asset, spec);
    return {key, url: `${this.publicBase}/${key}`, width: asset.width, height: asset.height, format: spec.format, bytes: asset.bytes, role: spec.role, sha256: copied.sha256};
  }
  async verifyCopies(job: StoredMediaJob): Promise<boolean> {
    if (!job.originalCopy || !(await objectMatches(this.client, this.privateBucket, job.originalCopy.key, job.originalCopy.bytes, job.id))) return false;
    for (const spec of job.specs) {
      const variant = job.copied[spec.id];
      if (!variant || !(await objectMatches(this.client, this.publicBucket, variant.key, variant.bytes, job.id))) return false;
    }
    return true;
  }
}

export function verifyMediaWebhook(body: string, timestampValue: string | null, signature: string | null): {jobId: string; publicId: string} {
  const timestamp = Number(timestampValue);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(timestamp) || timestamp < now - 7200 || timestamp > now + 60 || !signature || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(signature)) throw new MediaError('signature', 401, 'Invalid notification');
  const secret = config().api_secret;
  const expected = createHash(signature.length === 64 ? 'sha256' : 'sha1').update(body + timestamp + secret).digest('hex');
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw new MediaError('signature', 401, 'Invalid notification');
  const data = record(JSON.parse(body));
  const publicId = typeof data.public_id === 'string' ? data.public_id : '';
  const match = /^axis-site\/pipeline-v1\/([a-f0-9-]{36})$/.exec(publicId);
  if (!match) throw new MediaError('identity', 400, 'Invalid notification');
  return {jobId: match[1], publicId};
}
