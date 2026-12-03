import { decodeJwt } from 'jose';
import { requireAdmin } from '@/lib/admin-auth-server';
import { MediaError, MediaJobs } from './engine';
import { createR2Client, R2JobStore } from './storage';
import { CloudinaryR2Processor } from './processor';

export function createMediaRuntime() {
  const {MEDIA_PRIVATE_BUCKET, R2_BUCKET_NAME, R2_PUBLIC_URL} = process.env;
  if (process.env.MEDIA_ENABLED !== '1' || !MEDIA_PRIVATE_BUCKET || !R2_BUCKET_NAME || !R2_PUBLIC_URL || MEDIA_PRIVATE_BUCKET === R2_BUCKET_NAME) throw new MediaError('configuration', 503, 'خدمة تجهيز الملفات غير مفعلة بعد');
  const publicUrl = new URL(R2_PUBLIC_URL);
  if (publicUrl.protocol !== 'https:' || publicUrl.search || publicUrl.hash || publicUrl.username || publicUrl.password) throw new MediaError('configuration', 503, 'إعدادات عرض الملفات غير مكتملة');
  const client = createR2Client();
  const store = new R2JobStore(client, MEDIA_PRIVATE_BUCKET);
  return {service: new MediaJobs(store, new CloudinaryR2Processor(client, MEDIA_PRIVATE_BUCKET, R2_BUCKET_NAME, R2_PUBLIC_URL.replace(/\/$/, ''))), store, client, privateBucket: MEDIA_PRIVATE_BUCKET};
}
export function createMediaService(): MediaJobs { return createMediaRuntime().service; }
export async function authorizedOwner(request: Request): Promise<string | Response> {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  // decodeJwt is intentionally AFTER requireAdmin's signature/audience/issuer,
  // expiration and existing verified-Google-owner policy checks.
  const token = request.headers.get('authorization')!.slice(7);
  const owner = decodeJwt(token).sub;
  if (!owner) throw new MediaError('auth', 401, 'تسجيل الدخول مطلوب');
  return owner;
}
export async function limitedBody(request: Request, limit = 8192): Promise<string> {
  const stated = Number(request.headers.get('content-length'));
  if (stated > limit) throw new MediaError('body', 413, 'حجم الطلب أكبر من المسموح');
  if (!request.body) return '';
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let total = 0;
  try {
    while (true) {
      const {done, value} = await reader.read(); if (done) break;
      total += value.byteLength;
      if (total > limit) { await reader.cancel(); throw new MediaError('body', 413, 'حجم الطلب أكبر من المسموح'); }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally { reader.releaseLock(); }
}
export async function limitedJson(request: Request): Promise<unknown> {
  try { return JSON.parse(await limitedBody(request)); }
  catch (e) { if (e instanceof MediaError) throw e; throw new MediaError('json', 400, 'بيانات الطلب غير صالحة'); }
}
export function mediaJson(value: unknown, status = 200): Response {
  return Response.json(value, {status, headers: {'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'}});
}
export function mediaFailure(error: unknown): Response {
  if (error instanceof MediaError) return mediaJson({error: error.message, retryable: error.retryable}, error.status);
  return mediaJson({error: 'تعذر تجهيز الملف الآن، حاول لاحقًا', retryable: true}, 503);
}
