import { createMediaService, limitedBody, mediaFailure, mediaJson } from '@/lib/media/server';
import { verifyMediaWebhook } from '@/lib/media/processor';
export const runtime = 'nodejs';
export const maxDuration = 120;
export async function POST(request: Request) {
  try {
    const body = await limitedBody(request, 64 * 1024);
    const verified = verifyMediaWebhook(body, request.headers.get('x-cld-timestamp'), request.headers.get('x-cld-signature'));
    const service = createMediaService();
    const start = Date.now();
    let result = await service.notified(verified.jobId);
    // Each step copies at most one bounded asset. Cloudinary retries non-2xx
    // callbacks; authenticated polling also reconciles without starting encodes.
    while (result.status === 'processing' && Date.now() - start < 45_000) {
      const previous = result.progress.completed;
      result = await service.notified(verified.jobId);
      if (result.status === 'processing' && result.progress.completed === previous) break;
    }
    return mediaJson({received: true, status: result.status}, result.status === 'processing' ? 503 : 200);
  } catch (e) { return mediaFailure(e); }
}
