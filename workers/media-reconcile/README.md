# Media reconciliation caller

The unpublished caller uses `redirect: 'manual'` and rejects every non-2xx
response. This works with its `2026-12-03` compatibility date without requiring
the later `fetch_redirect_error` compatibility flag, and prevents redirecting its
private authorization header to another host. The fixed target is the website's
`/api/media/reconcile` route. Cron activation and secret installation remain a
separate release gate.

Reference: [Cloudflare's redirect-error compatibility flag](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#reject-redirects-in-fetch).

Node scheduler tests run with the website test suite. The optional real-workerd
diagnostic requires an already available Miniflare package and the shared guard:

```sh
/home/eslamnawar/.local/bin/media-safe-run --profile standard env \
  MEDIA_MINIFLARE_MODULE=/path/to/existing/miniflare/dist/src/index.js \
  /home/eslamnawar/.nvm/versions/node/v22.23.2/bin/node --test tests/media-scheduler.mjs
```

Run from `apps/marketing-site`. The diagnostic simulates the upstream service
inside Miniflare: it sends no real credentials or external network requests. It
executes the before variant in the actual cached runtime, verifies zero outbound
requests, then executes the candidate and checks success plus a foreign 302 with
only one outbound request. The cached runtime's supported compatibility-date
range is a material limitation and must be reported if it cannot run the exact
configured date. This is not evidence of a deployed cron or live Vercel access.
