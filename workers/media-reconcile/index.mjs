const TARGET = 'https://site-cloudflare.vercel.app/api/media/reconcile';

/** This worker schedules network reconciliation only. Media encoding happens at
 * the provider and ready media is delivered from R2, never through this worker. */
export async function runReconciliation(env, fetcher = fetch) {
  if (typeof env.MEDIA_RECONCILE_SECRET !== 'string' || env.MEDIA_RECONCILE_SECRET.length < 32) {
    throw new Error('Media reconciliation secret is missing');
  }
  const response = await fetcher(TARGET, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.MEDIA_RECONCILE_SECRET}` },
    // Manual works before fetch_redirect_error's default compatibility date.
    // Reject the returned non-2xx below instead of forwarding the secret.
    redirect: 'manual',
    signal: AbortSignal.timeout(110_000),
  });
  if (!response.ok) throw new Error(`Media reconciliation failed (${response.status})`);
  return response.json();
}

export default {
  async fetch() { return new Response('Not found', { status: 404 }); },
  scheduled(_controller, env, context) {
    context.waitUntil(runReconciliation(env).catch(error => {
      console.error(error instanceof Error ? error.message : 'Media reconciliation failed');
      throw error;
    }));
  },
};
