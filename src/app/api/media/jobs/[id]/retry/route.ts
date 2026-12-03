import { authorizedOwner, createMediaService, limitedJson, mediaFailure, mediaJson } from '@/lib/media/server';
import { MediaError } from '@/lib/media/engine';
export const runtime = 'nodejs';
export const maxDuration = 90;
export async function POST(request: Request, context: {params: Promise<{id: string}>}) {
  try {
    const owner = await authorizedOwner(request); if (owner instanceof Response) return owner;
    const body = request.body ? await limitedJson(request) : {};
    if (!body || typeof body !== 'object' || Array.isArray(body) || ('restartPreparation' in body && typeof body.restartPreparation !== 'boolean')) throw new MediaError('input', 400, 'بيانات إعادة المحاولة غير صالحة');
    return mediaJson(await createMediaService().retry((await context.params).id, owner, {restartPreparation: 'restartPreparation' in body && body.restartPreparation === true}));
  } catch (e) { return mediaFailure(e); }
}
