import { authorizedOwner, createMediaService, mediaFailure, mediaJson } from '@/lib/media/server';
export const runtime = 'nodejs';
export const maxDuration = 90;
export async function GET(request: Request, context: {params: Promise<{id: string}>}) {
  try {
    const owner = await authorizedOwner(request); if (owner instanceof Response) return owner;
    return mediaJson(await createMediaService().get((await context.params).id, owner));
  } catch (e) { return mediaFailure(e); }
}
