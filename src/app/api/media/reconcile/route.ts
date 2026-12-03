import { authorizedReconciler, reconcilePending } from '@/lib/media/reconcile';
import { createMediaRuntime, mediaFailure, mediaJson } from '@/lib/media/server';
export const runtime = 'nodejs';
export const maxDuration = 120;
export async function POST(request: Request) {
  if (!authorizedReconciler(request)) return mediaJson({error: 'Unauthorized'}, 401);
  try { return mediaJson(await reconcilePending(createMediaRuntime())); }
  catch (e) { return mediaFailure(e); }
}
