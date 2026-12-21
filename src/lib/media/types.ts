export type MediaKind = 'image' | 'video';
export type MediaPurpose = 'project' | 'product' | 'offer' | 'hero' | 'site-image';
export type MediaState = 'uploaded' | 'processing' | 'ready' | 'failed';
export type VariantRole = 'image' | 'fallback' | 'mobile' | 'desktop' | 'posterDesktop' | 'posterMobile';

export interface MediaUploadInput {
  kind: MediaKind;
  purpose: MediaPurpose;
  fileName: string;
  bytes: number;
  contentType: string;
  frameSecondDesktop?: number;
  frameSecondMobile?: number;
}
export interface MediaVariant {
  url: string; key: string; width: number; height: number;
  format: string; bytes: number; role: VariantRole;
  sha256?: string;
}
export interface MediaResult {
  assetId: string; url: string; key: string; variants: MediaVariant[];
  posterUrlDesktop?: string; posterKeyDesktop?: string;
  posterUrlMobile?: string; posterKeyMobile?: string;
}
export interface UploadAuthorization { url: string; fields: Record<string, string>; }
export interface MediaJobResponse {
  jobId: string; status: MediaState; pollAfterMs: number;
  progress: {completed: number; total: number};
  result?: MediaResult; error?: string; retryable?: boolean;
  requiresPreparationConfirmation?: boolean;
  upload?: UploadAuthorization;
}
export interface VariantSpec {
  id: string; role: VariantRole; transformation: string; format: string;
  maxWidth: number; maxHeight?: number;
}
export interface ProviderAsset {
  version: number; format: string; bytes: number; width: number; height: number;
  /** Provider identity, not a content checksum. Integrity uses copy SHA-256. */
  identity?: string;
  /** Legacy snapshots may carry the optional provider ETag instead. */
  etag?: string; duration?: number;
}
export interface ProviderInspection {
  original: ProviderAsset;
  variants: Array<ProviderAsset & { id: string }>;
}
export interface StoredMediaJob {
  schema: 1; id: string; owner: string; input: MediaUploadInput;
  state: MediaState; createdAt: number; updatedAt: number;
  deadlineAt: number;
  nextCheckAt: number; attempts: number; specs: VariantSpec[];
  providerPublicId: string;
  source?: ProviderAsset;
  providerVariants?: Array<ProviderAsset & { id: string }>;
  preparation?: { requestedAt: number; lastAttemptAt: number; attempts: number };
  originalCopy?: { key: string; bytes: number; sha256: string };
  copied: Record<string, MediaVariant>;
  lease?: { token: string; until: number };
  error?: string; retryable?: boolean; result?: MediaResult;
  requiresPreparationConfirmation?: boolean;
}
export interface VersionedJob { job: StoredMediaJob; etag: string; }
export interface JobStore {
  read(id: string): Promise<VersionedJob | null>;
  write(job: StoredMediaJob, expectedEtag: string | null): Promise<string>;
}
export interface MediaProcessor {
  authorize(job: StoredMediaJob): UploadAuthorization;
  specifications(input: MediaUploadInput): VariantSpec[];
  assertQuota(): Promise<void>;
  inspect(job: StoredMediaJob): Promise<ProviderInspection | null>;
  prepare(job: StoredMediaJob): Promise<void>;
  copyOriginal(job: StoredMediaJob, source: ProviderAsset): Promise<{key: string; bytes: number; sha256: string}>;
  copyVariant(job: StoredMediaJob, spec: VariantSpec, asset: ProviderAsset): Promise<MediaVariant>;
  verifyCopies(job: StoredMediaJob): Promise<boolean>;
}
