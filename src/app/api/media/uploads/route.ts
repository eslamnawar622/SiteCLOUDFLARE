import { authorizedOwner, createMediaService, limitedJson, mediaFailure, mediaJson } from '@/lib/media/server';
export const runtime = 'nodejs';
export const maxDuration = 30;
export async function POST(request: Request) {
  try {
    const owner = await authorizedOwner(request); if (owner instanceof Response) return owner;
    return mediaJson(await createMediaService().create(owner, await limitedJson(request)), 201);
  } catch (e) { return mediaFailure(e); }
}
