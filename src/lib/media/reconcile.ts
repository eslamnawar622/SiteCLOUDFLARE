import { randomUUID, timingSafeEqual } from 'node:crypto';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import type { S3Client } from '@aws-sdk/client-s3';
import type { R2JobStore } from './storage';
import { httpStatus } from './storage';
import type { MediaJobs } from './engine';
import { MediaConflict, MediaError } from './engine';

export function authorizedReconciler(request: Request, configuredSecret = process.env.MEDIA_RECONCILE_SECRET): boolean {
  const supplied = request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
  if (!configuredSecret || configuredSecret.length < 32 || !supplied || supplied.length !== configuredSecret.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(configuredSecret));
}
interface CursorState { cursor?: string; lease?: {token: string; until: number}; }
export async function reconcilePending(runtime: {client: S3Client; privateBucket: string; store: R2JobStore; service: MediaJobs}) {
  const key = 'media-reconciliation/v1/state.json';
  let etag: string | undefined; let state: CursorState = {};
  try {
    const result = await runtime.client.send(new GetObjectCommand({Bucket: runtime.privateBucket, Key: key}));
    if (!result.Body || !result.ETag || (result.ContentLength ?? Infinity) > 8192) throw new MediaError('cursor', 503, 'تعذر قراءة حالة المتابعة', true);
    state = JSON.parse(await result.Body.transformToString()) as CursorState; etag = result.ETag;
  } catch (e) { if (httpStatus(e) !== 404) throw e; }
  if (state.lease && state.lease.until > Date.now()) return {busy: true, processed: 0};
  const lease = {token: randomUUID(), until: Date.now() + 150_000};
  try {
    const result = await runtime.client.send(new PutObjectCommand({Bucket: runtime.privateBucket, Key: key, Body: JSON.stringify({...state, lease}), ContentType: 'application/json', CacheControl: 'private, no-store', ...(etag ? {IfMatch: etag} : {IfNoneMatch: '*'})}));
    if (!result.ETag) throw new MediaError('cursor', 503, 'تعذر حفظ حالة المتابعة', true);
    etag = result.ETag;
  } catch (e) { if (httpStatus(e) === 412 || httpStatus(e) === 409) return {busy: true, processed: 0}; throw e; }
  const started = Date.now(); let processed = 0; let ready = 0;
  const page = await runtime.store.pending(state.cursor, 4);
  for (const id of page.ids) {
    if (processed && Date.now() - started > 45_000) break;
    try {
      const result = await runtime.service.notified(id);
      processed++;
      if (result.status === 'ready') ready++;
    } catch (e) {
      if (!(e instanceof MediaConflict || e instanceof MediaError)) throw e;
      processed++;
    }
  }
  // The index is cyclic and bounded. Markers for unfinished jobs remain and
  // are revisited after the continuation wraps, including expired job leases.
  await runtime.client.send(new PutObjectCommand({Bucket: runtime.privateBucket, Key: key, Body: JSON.stringify(page.cursor ? {cursor: page.cursor} : {}), ContentType: 'application/json', CacheControl: 'private, no-store', IfMatch: etag}));
  return {busy: false, processed, ready, hasMore: !!page.cursor};
}
