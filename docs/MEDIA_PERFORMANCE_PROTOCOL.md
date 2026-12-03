# ADR: Automatic marketing website media preparation

Status: Owner-approved; media runtime published on Vercel; periodic recovery caller inactive.
Date: 2026-12-03 (Cairo).
Decider: Eslam Nawar.

## Outcome

The owner uploads ordinary project/product images or offer/hero videos. The site
prepares delivery variants automatically, keeps the original, shows processing
progress and publishes a replacement only after its delivery files are ready.
No manual compression or source-code URL list is required for each upload.

## Current evidence

- Windows marketing source: `D:\شغل محمد\NEXTJS\my-map-app` and its existing
  `axis-video-performance` worktree, last saved video change `bc63278`.
- Canonical local preview: `.expo/site-windows-preview-20261203`. This is an
  ignored preview, not a durable production source or approved release target.
- Separate uncommitted admin authentication work exists in `my-map-app`.
  Preserve it; do not replace it with the older video branch during integration.
- Media uploads end in R2 bucket `my-uploads`; Firestore holds website metadata.
  Video flows currently stage in Cloudinary, copy the supplied video and extracted
  posters to R2, then remove the temporary Cloudinary video.
- Existing optimized-media mapping names a few historical assets. New uploads
  fall back to their original URLs; this does not implement automatic encoding.
- Read-only inventory: 148 files plus 8 zero-byte folder markers, 248,894,400 bytes.

## Decision proposed

Use Cloudinary for asynchronous image/video preparation and Cloudflare R2 for
durable originals and prepared delivery files. Serve prepared files through an
owner-controlled media domain with Cloudflare caching. Firestore records asset
identity, lifecycle and variant references. Verify current provider entitlement,
processing quotas, costs and hosting before enabling the pipeline; do not assume
R2's free storage includes Cloudinary processing.

| Option | Benefit | Cost / limitation |
| --- | --- | --- |
| Cloudinary preparation + R2 delivery (proposed) | Reuses both existing services and avoids laptop processing | Two services, transfer orchestration, transformation quotas |
| Cloudinary preparation + delivery | Simpler processing-to-playback path | Changes delivery provider and bandwidth/storage billing |
| R2 + separately operated encoder | Full encoding control | R2 itself is not an encoder; requires a durable compute service, queue and operations |

## Upload and publication contract

1. Validate administrator identity and ownership server-side. Issue short-lived
   upload authorization with configured byte, media-type and duration limits.
   Validate actual decoded content too; extensions alone are insufficient.
2. Upload with progress to a staging identity; preserve the original in protected
   storage. Do not expose secrets or arbitrary server-side fetch destinations.
   Large files use supported resumable/chunked upload rather than buffering an
   entire file in a request handler or encoding in the visitor's browser.
3. Create a durable asset job: `uploaded -> processing -> ready`, or `failed`.
   Jobs have an owner, checksum, pipeline version and retry history. Repeated
   submissions/webhooks must not duplicate jobs or overwrite another revision.
4. Generate derivatives asynchronously through the processing provider. Validate
   callback signatures and job/asset identity. Reconcile missing callbacks through
   bounded retries; provider completion alone does not mean R2 publication is ready.
5. Verify every required derivative exists, has valid metadata, decodes, and can be
   served from its final destination before marking the asset ready.
6. Publish the ready manifest with an expected-revision check. A late job for an
   earlier edit cannot replace a newer selection. Keep the previous ready media
   visible while processing or after failure. A new item cannot publish unfinished
   media; its upload screen offers a clear retry without re-entering item details.
7. Staging cleanup follows verified durable retention. Do not delete originals,
   shared assets or prior versions automatically without an approved retention
   policy. Deleting a catalog entry must respect references and existing safeguards.

## Image policy

- Correct orientation, preserve aspect ratio and intentional crops, remove
  unnecessary metadata and generate responsive variants without upscaling.
- Start with widths 480/960/1600/2400, WebP plus compatible fallback. Keep PNG
  transparency and fine architectural drawing/text detail where lossy encoding
  visibly damages it. AVIF can follow measured provider support/cost evaluation.
- Suggested delivery targets, subject to visual acceptance: thumbnails <=150KB,
  normal card images <=250KB, larger gallery images <=600KB. These are targets,
  not permission to destroy detail to meet an arbitrary byte count.
- Store dimensions and use matching `srcset`/`sizes`, reserved layout space and
  lazy loading below the fold. Preload only the actual first-view critical image.

## Video policy

- Prepare broadly compatible MP4/H.264 fast-start renditions, typically 480p/720p
  for smaller screens and up to 1080p for larger screens, without upscaling.
  Preserve duration, orientation and intended framing; do not silently shorten or
  crop a clip. Keep original audio for playback when the visitor enables sound.
- Bitrate depends on motion/detail and measured visual quality, not one fixed
  file-size limit. Generate lightweight posters at the chosen frame(s).
- Opening video gets immediate loading priority, one device-appropriate source,
  muted inline autoplay and a poster until the first playable frame. Browser
  autoplay restrictions remain authoritative; offer a visible playback fallback.
- Warm other videos near the viewport and play only when visible. Pause hidden
  tabs/offscreen video. Respect reduced-motion/data-saving preferences and avoid
  downloading all catalog videos on entry.
- Consider adaptive streaming later if clip duration, traffic and measured stalls
  justify it; it is not a prerequisite for short background and offer clips.

## Delivery, storage and growth

- Use immutable, versioned delivery keys and appropriate cache/content headers;
  retain old URLs during migration. Confirm byte-range playback and correct MIME.
- Configure a media custom domain and verify caching instead of relying on the
  rate-limited development `r2.dev` endpoint. Do not guess or change DNS targets.
- Paginate growing project/product catalogs; homepage previews stay bounded.
- Track original and derivative storage separately, processing usage, failures and
  cache behavior. Warn before configurable budget limits. Stop/defer preparation
  clearly at a provider quota; do not rotate accounts to evade service limits.

## Acceptance and release gates

- Establish a production-mode baseline; the existing webpack development preview
  is not a performance benchmark. Use repeatable cold/warm tests on an agreed
  mobile device profile and a documented connection, initially 10Mbps/100ms RTT.
- Initial acceptance targets: p75 LCP <=2.5s and CLS <=0.1; for a ready opening
  video, p75 first playable frame <=2.5s from navigation on the agreed profile.
  Use at least 10 runs for a provisional comparison; report samples and outliers.
  Targets are test conditions, not a universal guarantee on arbitrary connections.
- Visually compare detail, transparency, colors, crops, captions and video motion.
  Verify the visitor does not download original full-resolution gallery media or
  both desktop/mobile video versions unnecessarily.
- Manually upload representative images/videos through the original admin UI;
  check processing progress, retry, refresh/reopen, editing during processing,
  duplicate callbacks, quota/failure states and preservation of old ready media.
- Manually verify first entry, autoplay/fallback, offer playback, galleries,
  product images, navigation, mobile layout and a full reload. Use authorized
  isolated fixtures; do not republish real offers or delete existing media.
- Required automated coverage: authorization, limits, callback validation,
  idempotency/revision fencing and failure-to-publication boundaries. Do not add
  tests that merely duplicate configuration constants.
- Release requires approved integration source, verified deployment/provider
  targets and quotas, passing manual candidate checks, backward-compatible asset
  manifests and a rollback to previous ready URLs. Keep the employee/payroll app
  and its services outside this change's runtime scope.

## Next steps

1. Owner confirms this bounded pipeline and the proposed provider roles.
2. Identify production website hosting/domain and current provider plan limits;
   establish durable website source inside the canonical workspace while
   preserving both existing video and administrator-authentication changes.
3. Implement and validate one image flow, then one video flow, then extend the
   shared pipeline to project/product/offer/hero entry points.
4. Measure and review before enabling the pipeline or migrating existing media.
   Existing asset migration is a separate bounded batch; never blindly reprocess
   or delete all stored files.

## Primary references

- https://cloudinary.com/documentation/eager_and_incoming_transformations
- https://cloudinary.com/documentation/upload_presets
- https://developers.cloudflare.com/r2/platform/limits/
- https://developers.cloudflare.com/r2/buckets/public-buckets/
- https://nextjs.org/docs/pages/api-reference/components/image

## Implementation evidence (2026-12-03)

See canonical docs/SESSION_HANDOFF.md for current verification. Verified Free-plan effective limits are 10,000,000 bytes/25MP per image and 100,000,000 bytes/180s per video. Cloudinary is processing-only for ready assets; retained staging sources still consume provider storage until a separate safe cleanup policy is approved. Custom-domain caching is deferred by the owner. Google owner login and bounded owner-save rules are live; an actual section-title font save persisted after reload. The automatic media application is published from main ac62527 on Vercel. Actual owner image upload and hero mobile video upload/Save/reload/public playback passed. Periodic recovery scheduler remains inactive. Network timing targets remain unmeasured, and a smaller delivery rendition does not preserve source pixel resolution; the exact original is retained privately.
