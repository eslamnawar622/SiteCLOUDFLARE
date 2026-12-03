import { S3Client, GetObjectCommand, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import type { JobStore, StoredMediaJob, VersionedJob } from './types';
import { MediaConflict, MediaError, validJobId } from './engine';

export function httpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  return (error as {$metadata?: {httpStatusCode?: number}}).$metadata?.httpStatusCode;
}
export function createR2Client(): S3Client {
  const {R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY} = process.env;
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) throw new MediaError('configuration', 503, 'خدمة تجهيز الملفات غير مفعلة بعد');
  const endpoint = new URL(R2_ENDPOINT);
  if (endpoint.protocol !== 'https:' || !/^[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(endpoint.hostname)) throw new MediaError('configuration', 503, 'إعدادات خدمة الملفات غير مكتملة');
  return new S3Client({region: 'auto', endpoint: R2_ENDPOINT, credentials: {accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY}, maxAttempts: 2, requestHandler: {connectionTimeout: 5000, requestTimeout: 60_000}});
}
export class R2JobStore implements JobStore {
  constructor(private readonly client: S3Client, private readonly bucket: string) {}
  private key(id: string): string {
    if (!validJobId(id)) throw new MediaError('missing', 404, 'الملف غير موجود');
    return `media-jobs/v1/${id}.json`;
  }
  async read(id: string): Promise<VersionedJob | null> {
    try {
      const r = await this.client.send(new GetObjectCommand({Bucket: this.bucket, Key: this.key(id)}));
      if (!r.Body || !r.ETag || (r.ContentLength ?? Infinity) > 128 * 1024) throw new MediaError('job_invalid', 503, 'تعذر قراءة حالة الملف', true);
      const job: StoredMediaJob = JSON.parse(await r.Body.transformToString());
      if (job.schema !== 1 || job.id !== id || !job.owner || !Array.isArray(job.specs)) throw new MediaError('job_invalid', 503, 'تعذر قراءة حالة الملف', true);
      return {job, etag: r.ETag};
    } catch (e) { if (httpStatus(e) === 404) return null; throw e; }
  }
  async write(job: StoredMediaJob, expectedEtag: string | null): Promise<string> {
    try {
      const r = await this.client.send(new PutObjectCommand({Bucket: this.bucket, Key: this.key(job.id), Body: JSON.stringify(job), ContentType: 'application/json', CacheControl: 'private, no-store', ...(expectedEtag ? {IfMatch: expectedEtag} : {IfNoneMatch: '*'})}));
      if (!r.ETag) throw new MediaError('job_write', 503, 'تعذر حفظ حالة الملف', true);
      // This is an ephemeral work index, not an original or published asset.
      // Acknowledging ready work removes only the index marker; the private job
      // and original remain retained. Conditional creation makes repeats safe.
      const marker = `media-pending/v1/${job.id}`;
      if (job.state === 'ready' || (job.state === 'failed' && !job.requiresPreparationConfirmation && (!job.retryable || job.attempts >= 5))) await this.client.send(new DeleteObjectCommand({Bucket: this.bucket, Key: marker}));
      else {
        try { await this.client.send(new PutObjectCommand({Bucket: this.bucket, Key: marker, Body: '', IfNoneMatch: '*', CacheControl: 'private, no-store'})); }
        catch (e) { if (httpStatus(e) !== 412 && httpStatus(e) !== 409) throw e; }
      }
      return r.ETag;
    } catch (e) { if (httpStatus(e) === 412 || httpStatus(e) === 409) throw new MediaConflict(); throw e; }
  }
  async pending(cursor?: string, limit = 4): Promise<{ids: string[]; cursor?: string}> {
    const r = await this.client.send(new ListObjectsV2Command({Bucket: this.bucket, Prefix: 'media-pending/v1/', MaxKeys: Math.max(1, Math.min(10, limit)), ...(cursor ? {ContinuationToken: cursor} : {})}));
    return {ids: (r.Contents ?? []).map(o => o.Key?.slice('media-pending/v1/'.length) ?? '').filter(validJobId), ...(r.NextContinuationToken ? {cursor: r.NextContinuationToken} : {})};
  }
}
export async function objectMatches(client: S3Client, bucket: string, key: string, bytes: number, jobId: string, signal = AbortSignal.timeout(5000)): Promise<boolean> {
  try {
    const r = await client.send(new HeadObjectCommand({Bucket: bucket, Key: key}), {abortSignal: signal});
    return r.ContentLength === bytes && r.Metadata?.['media-job'] === jobId;
  } catch (e) { if (httpStatus(e) === 404) return false; throw e; }
}
