# Website work log

## 2026-12-03 — Dell G15 Linux — Google authentication bootstrap approved

Owner approved enabling Google login and reviewed owner-only content publication for verified IAM owner nawareslam330@gmail.com on existing Firebase project axis-design-studio (35214129698), separate from the employee application. This commit prepares ONLY Google provider configuration with explicit production/local redirect origins. Existing public website source, media and Firestore rules are unchanged. Before setup: project ACTIVE and owner IAM verified, but Auth configuration endpoints return CONFIGURATION_NOT_FOUND/404 and candidate admin sign-in visibly reports missing setup. Expected after applying this exact config: Google provider available; Firestore writes remain denied until separately tested owner rules are released.

Changed paths: firebase.auth.json; docs/WORK_LOG.md. JSON parsing passed and exact known project/email/origins reviewed. No Auth deployment has occurred at preparation time. No credential or token is included. Current media pipeline remains a separate uncommitted candidate and is NOT published by this commit. Release operator must record actual Auth result and independently verify provider/allowed domains before claiming success.

Device authentication was verified against GitHub SSH fingerprint SHA256:MoSgDbQPLBLwZGjJYf7Y+t1xY3SnF793CmasctUelfo (Dell G15 Linux). Auth deployment is the only intended external change; enabling sign-in does not grant CMS write access.

Follow-up: applying 1459e32 returned HTTP400 INVALID_OAUTH_CLIENT_REDIRECT_URI; no successful Auth activation claimed. Narrowed provider bootstrap redirects to the two known HTTPS production URLs. Local authorized domains will be verified separately after provisioning. This removes optional development redirects; CMS access scope is unchanged.

Auth follow-up: source afa1b88 deployed successfully using Firebase CLI15.18.0; independent Admin API read returned Google provider enabled=true and exact authorized domains axis-design-studio.firebaseapp.com, axis-design-studio.web.app, site-cloudflare.vercel.app. No rules/CMS writes changed. Add only documented http://localhost for local owner-flow verification; omit raw 127.0.0.1 from provisioning after previous redirect rejection. Runtime media remains unpublished.

## 2026-12-03 — Dell G15 Linux — Verified owner content-save rule release prepared

Before: every browser CMS write was denied, including the exact owner; actual local section-title Save returned Missing or insufficient permissions. After applying this rules-only source: only verified Google nawareslam330@gmail.com may create/update validated projects/products/offers/appSettings and the private atomic offer pointer. Visitors/other identities, private leads, nested/unlisted writes and all hard deletes remain denied. Public portfolio reads are unchanged. Existing nested render metadata/buttons may remain unchanged; new bounded *MediaJson/heroButtonsJson strings are intentionally opaque to rules and strictly decoded by the separately tested candidate. Rules do not prove R2 processing readiness.

Changed files: firestore.rules; firestore.rollback.rules (exact read-only live baseline); firebase.rules.json; docs/FIRESTORE_OWNER_RULES_REVIEW.md; docs/WORK_LOG.md. Auth configuration unchanged in this scope. Rules SHA256 8e52366cf37bfe6b7bd656c7a0a04a05c597dd0feccf028e393fbd03b0c84ed1. Real emulator18/18PASS including20-image projects/products/fullsettings with8serializedbuttons and negative identities/schema/private-read/write cases; independent read-only review bound to the same hash found no critical scope expansion. Candidate media/codec/helper unit suite85/85PASS; TypeScript PASS. Existing public two-button legacy payload parses compatibly. Actual owner Google login/image upload/ready/reload/explicitRestore/Resume succeeded on the local candidate; no CMS content save yet.

The deployed artifact is rules only, not the media runtime. Candidate source remains in canonical apps/marketing-site, separate from this clean main release checkout. Main source/release outcome must be recorded after deployment, followed by actual owner title Save/reload verification. Vercel media environment, scheduler, full runtime release and performance gates remain pending. No actual rules deployment or content write at preparation time. Device GitHub SSH fingerprint already verified as Dell G15 Linux.

## 2026-12-03 — Dell G15 Linux — Preserve legacy media while saving settings

Actual a37226b rules deployment succeeded (ruleset f29036b7-adca-4417-b392-863c41ba366d; live hash matched8e52366...), but the owner UI section-font Save still returned insufficient permissions. Existing36-field settings with10legacy media roots took the fallback checks past Firestore's1000-expression limit; prior all-prepared test data missed this. New anonymized same-shape regression failed18/19 before correction, then19/19 passed after exact same-field legacy equality is checked first. Updating20/54 fonts and replacing one hero while other roots remain legacy both pass. Root URL/key type/size/path and exact-owner schema permissions are unchanged; foreign/cross-slot legacy reuse remains denied.

Changed paths: firestore.rules; docs/FIRESTORE_OWNER_RULES_REVIEW.md; docs/WORK_LOG.md. Final rules SHA256 b23fdb11ec2c7330760eaf40594b40f84e90ee3623c4fbe38dfe0dc10168c3c8. Independent exact-diff review passed for this same SHA: equality remains tied to the same prior field and existing type/length/path/actor limits are unchanged. Prior85-unit/typecheck/build results remain for unchanged app inputs. This follow-up is rules only; media runtime/Vercel environment/scheduler not deployed. No CMS save success yet; owner20/54 title save and reload will be repeated after this correction.

## 2026-12-03 — Dell G15 Linux — Full offer publication fits rules budget

New anonymized23-field legacy offer regression revealed atomic full-offer create exceeded1000 expressions while existing-offer edits passed. Inlining equivalent numeric/media/root validators fixes the expression cost; actual emulator20/20PASS and independent exact-hash review passed. Only isValidOffer changed from b23; actor/paths/allowedfields/bounds/enums/pointer behavior unchanged. Rules SHA256928fb5617280abb0820e6106b94f69994864c153f132adf9beeabcf97d985561.

Changed paths: firestore.rules; docs/FIRESTORE_OWNER_RULES_REVIEW.md; docs/WORK_LOG.md. This prerequisite remains rules-only, before runtime integration. Actual owner project/product and archive-image Save/public reload passed; exact synthetic projects/products backed up and conditionally cleaned, two QA archived offers soft-hidden; canonical comparisons verified all original offers/pointer unchanged. No real offer republished, no media objects deleted. Runtime candidate1d177cd preview deployment5ch98VUkiwrfBGPTf7cTw7qj1rks READY; four required production variables saved as Secret in correct Vercel project. Quantitative Lighthouse pilot failed Chrome debugging startup (no timing results); further numerical benchmark deferred. Scheduled worker inactive pending correct-account deployment access; do not use employee application's Axisclinet account or GitHub Axis-Application-Data browser session.

## 2026-12-03 — Dell G15 Linux — Automatic media candidate prepared

Ordinary owner image/video uploads now use one authenticated signed preparation flow instead of storing a single unoptimized result. The server validates limits/provider source, retains a SHA-verified private R2 original, requests preparation once, and publishes verified responsive images or mobile/desktop videos/posters from public R2. Visitor ready-media delivery uses R2. Previous published media survives preparation failure and replacement. Normal polling/retry does not repeat encoding; ambiguous preparation requires explicit owner confirmation. Provider staging remains retained and consumes Cloudinary storage; no provider cleanup, bulk legacy migration or domain purchase was performed.

Projects/products/offers/hero/logo editors share sequential progress, cancellation fences, job resume and explicit draft restore/discard. Publication compares captured content revisions; offer replacement/archive/restore updates its private pointer transactionally. New media and hero button presentation metadata use bounded JSON storage with strict runtime codecs; rules bound opaque values and exact owner access rather than attesting readiness. Public prepared images use R2 responsive sources; catalogs paginate24items. Legacy media/field readers and the Windows admin authorization work are preserved. Old video preparation endpoints return authenticated410. Scheduler targets only this site, rejects redirects without forwarding its secret, and remains inactive.

Validation: final87/87 media tests PASS including actual-helper publication/CAS, codec/href validation and a cached real-workerd before/after redirect diagnostic; separate real Firestore emulator19/19PASS including the reproduced36-field legacy settings save/mixed-media regression and unauthorized identities/schema/private paths. TypeScript PASS. Production Next webpack build PASS, final build IDjCB2SakEjR_zqlSf0Vc_m. Default cloud build mode is not yet verified by a candidate deployment. Real provider image/video fixtures ready with all verified R2 outputs and video206Range evidence. Actual local owner Google login, image upload→ready, fullreload→explicitRestore/Resume with no duplicate, and section-font Save20/54→fullreload PASS. Independent public REST comparison found only the requested two font sizes and updatedAt changed. Existing two legacy hero buttons parse compatibly. No synthetic project/product/offer was publicly published and no old media was deleted.

Deployment status: auth and reviewed exact-owner Firestore rules are already live through main3e948b5 and predecessors; the media application candidate is NOT yet published. Four Vercel media environment values are privately prepared but not applied; current narrow browser form hides Import.env and the hidden file control could not be clicked. Scheduler cron remains empty and is not deployed. Remaining release gates: full media-save/replace journeys for affected editors, mobile/performance measurements, correct Vercel environment and candidate deployment verification, main integration before production runtime, scheduled caller activation after its target works, and final Floorplan/manual checks. No employee/payroll app files or deployment were changed by this candidate.

Affected relationships verified: Firebase owner identity and original public read scope; Cloudinary source/preparation metadata; private/public R2 copy verification; all four actual Firestore helper codecs/CAS; public media rendering and catalog cursors; scheduler credential redirect boundary. Full mobile/native behavior, provider billing totals across all buckets, custom-domain caching and ten-run performance targets are not verified.

Changed paths (checked against staged diff):
- AGENTS.md
- docs/ADMIN_PUBLICATION_GATE.md
- docs/FIRESTORE_OWNER_RULES_REVIEW.md
- docs/MEDIA_PERFORMANCE_PROTOCOL.md
- docs/WORK_LOG.md
- firebase.json
- firestore.rules
- next.config.ts
- package-lock.json
- package.json
- scripts/register-typescript.mjs
- scripts/run-media-tests.mjs
- src/app/admin/hero-video/page.tsx
- src/app/admin/layout.tsx
- src/app/admin/map/page.tsx
- src/app/admin/offers/page.tsx
- src/app/admin/products/page.tsx
- src/app/admin/projects/page.tsx
- src/app/admin/service-types/page.tsx
- src/app/admin/settings/page.tsx
- src/app/admin/team/page.tsx
- src/app/api/cloudinary/delete/route.ts
- src/app/api/hero-video/finalize/route.ts
- src/app/api/hero-video/upload-temp/route.ts
- src/app/api/media/jobs/[id]/complete/route.ts
- src/app/api/media/jobs/[id]/retry/route.ts
- src/app/api/media/jobs/[id]/route.ts
- src/app/api/media/reconcile/route.ts
- src/app/api/media/uploads/route.ts
- src/app/api/media/webhook/route.ts
- src/app/api/offer-video/finalize/route.ts
- src/app/api/offer-video/upload-temp/route.ts
- src/app/api/r2/delete/route.ts
- src/app/api/r2/upload/route.ts
- src/app/api/resolve-map-link/route.ts
- src/app/api/telegram/route.ts
- src/app/api/transfer-video/route.ts
- src/app/products/[slug]/page.tsx
- src/app/products/page.tsx
- src/app/projects/[slug]/page.tsx
- src/app/projects/page.tsx
- src/components/admin/AdminGate.tsx
- src/components/admin/GoogleMapsLinkInput.tsx
- src/components/admin/MapImagesManager.tsx
- src/components/admin/MediaUploadProgress.tsx
- src/components/home/HeroVideo.tsx
- src/components/home/OffersSection.tsx
- src/components/home/PaginatedCatalog.tsx
- src/components/home/ProductsGrid.tsx
- src/components/home/ProjectsGrid.tsx
- src/components/projects/ImageMagnifier.tsx
- src/components/projects/ProjectGalleryLightbox.tsx
- src/components/shared/PreparedImage.tsx
- src/lib/admin-auth-client.ts
- src/lib/admin-auth-server.ts
- src/lib/admin-policy.ts
- src/lib/admin-sign-in-error.ts
- src/lib/catalog-page.ts
- src/lib/cloudinaryUpload.ts
- src/lib/content-revision.ts
- src/lib/firebase.ts
- src/lib/firestore/offers.ts
- src/lib/firestore/products.ts
- src/lib/firestore/projects.ts
- src/lib/firestore/settings.ts
- src/lib/hero-buttons-storage.ts
- src/lib/media-upload-client.ts
- src/lib/media/engine.ts
- src/lib/media/limits.mjs
- src/lib/media/processor.ts
- src/lib/media/reconcile.ts
- src/lib/media/server.ts
- src/lib/media/storage.ts
- src/lib/media/types.ts
- src/lib/prepared-media-storage.ts
- src/types/offer.ts
- src/types/product.ts
- src/types/project.ts
- tests/media-backend-input.mjs
- tests/media-backend-provider-metadata.mjs
- tests/media-catalog-boundaries.mjs
- tests/media-client-boundaries.mjs
- tests/media-content.mjs
- tests/media-firestore-rules.mjs
- tests/media-hero-buttons-storage.mjs
- tests/media-prepared-storage.mjs
- tests/media-qa-engine.mjs
- tests/media-qa-publication.mjs
- tests/media-scheduler.mjs
- tests/media-sign-in-error.mjs
- workers/media-reconcile/README.md
- workers/media-reconcile/index.mjs
- workers/media-reconcile/wrangler.toml

## 2026-12-03 — Dell G15 Linux — Candidate reconciled with live setup

Integrated expected origin/main3e948b5 auth/rules-only history into the media feature branch. The sole add/add work-log conflict was resolved by retaining the complete main log followed by the complete candidate entry. Inherited firebase.auth.json, firebase.rules.json and original firestore.rollback.rules; application source and tested rules/codec behavior are unchanged. Actual title Save20/54 and fullreload were verified; independent REST found only those sizes and updatedAt changed. Media runtime remains unpublished; environment/scheduler/performance and full editor-save gates remain.

## 2026-12-03 — Dell G15 Linux — Media runtime ready for Production integration

Owner requested publication on the correct website account. Automatic signed upload prepares image/video derivatives once and serves verified ready files from R2; old published media remains until explicit content Save. Final offer-only rules evaluation optimization matches origin/main55c3b69 exactly, with 20/20 real emulator tests and independent exact-hash review (928fb5617280abb0820e6106b94f69994864c153f132adf9beeabcf97d985561). Changed paths in this commit: firestore.rules; tests/media-firestore-rules.mjs; docs/FIRESTORE_OWNER_RULES_REVIEW.md; docs/WORK_LOG.md. Application inputs remain those verified by 87/87 tests, TypeScript, production webpack build jCB2SakEjR_zqlSf0Vc_m and Vercel Preview1d177cd Ready5ch98VUkiwrfBGPTf7cTw7qj1rks.

Candidate manual owner UI verified image uploads, ready thumbnails, explicit draft restore/resume after reload, project/product Save and public detail reload, archive image Save/reload, hero video upload/ready without replacing the published hero, and settings font Save/reload. Isolated project/product records were conditionally cleaned, two archive QA records soft-hidden; existing offers/pointer were verified unchanged and no media objects deleted. Preview first-page video autoplay and desktop/mobile source selection worked. Four production media variables were saved as Secret in the correct Vercel project site-cloudflare. Quantitative timing was not measured; further benchmarks deferred at the owner's request to finish publication.

Website runtime publication still pending at preparation time. Periodic reconciliation Worker remains inactive and not deployed: existing Linux Cloudflare credentials belong to the employee application, and the unrelated Axis-Application-Data GitHub authorization page was closed without completing repository linking. Normal client polling and signed callbacks are implemented; do not claim periodic recovery active. Website hosting remains Vercel; custom-domain caching and source-retention cleanup remain separately deferred. Production runtime rollback target is the preceding Vercel deployment, with compatible owner rules preserved.

## 2026-12-03 — Dell G15 Linux — Production website media published and manually verified

Before: main only provisioned Google/owner saves; new upload automation was isolated in Preview. After: tested runtime source ac62527e91d0216905b32784964cfed6ccc6135f pushed as clean main==origin/main, automatically deployed to correct Vercel project site-cloudflare, Production4XhgmLs7f8CZTJttfC9EDGi7bMh3 Ready51s at19:13:18 Cairo. URL https://site-cloudflare.vercel.app; deployment URL https://site-cloudflare-fcyhth5yx-eslamnowar110-5298s-projects.vercel.app. Previous Production55c3b69 / BEtwaHuvdEyxi9CvnRBZYVLhj6Bg remains the runtime rollback target; compatible owner rules remain live. Final rules independently read back as928fb561… ruleset90ffbeda-ee40-4d17-99af-df94eccb2afd.

Actual Production owner Google login330, image upload78c7a137 ready, public homepage/autoplay, projects navigation and gallery open/close passed. Image test draft was explicitly discarded without publishing a project. Owner then explicitly requested manual video replacement: same existing mobile clip uploaded through hero UI, job48d9a90c ready, clicked Save, fullreload retained new media/v1 R2 URL/poster. Fresh390px public page selected that mobile source, muted/playing/readyState4 and15.583333s; offscreen offer had no source. Desktop hero URL remained unchanged. Exact changed settings fields: heroMobileVideoUrl,heroMobilePosterUrl,heroMobileVideoKey,heroMobilePosterKey,heroDesktopMediaJson(null),heroMobileMediaJson,updatedAt; other fields unchanged. Before/after snapshots and bounded verification evidence remain private/ignored under canonical .expo/marketing-media-qa-20261203.

Input original3,027,676 bytes720×1280 retained privately with matching SHA; mobile delivery1,421,800 bytes404×720 (53.0%smaller), same duration and AAC stereo44.1kHz. Sequential protected full decode/SSIM passed0.954023 against scaled source; this is not proof of lossless output or network startup timing. Public delivery Range206/immutable headers verified. Four variants and one provider preparation request recorded. No media objects deleted.

This follow-up edits only docs/ADMIN_PUBLICATION_GATE.md, docs/MEDIA_PERFORMANCE_PROTOCOL.md and docs/WORK_LOG.md; application code unchanged. Automated87/87, rules20/20, TypeScript/build and candidate manual evidence remain applicable. Numeric timing is unmeasured/deferred; periodic reconciliation Worker remains inactive pending correct website Cloudflare access. Custom media domain and source cleanup remain deferred. Website stays on Vercel, no employee application changes. Current-offer edit UI uploaded existing33.2s clip to job5f7b820b-1f66-4c24-bb29-284b3cf3f5c3, reached ready with four variants and one preparation request; preview loaded R2 desktop.mp4 and both posters, while original current-offer file stayed published. Cancel then fullreload returned an empty new-offer form without a draft. No offer Save/republish was performed. Floorplan refreshed146files/0unassigned and actual browser verified live-vs-inactive status at http://127.0.0.1:4379.

## 2026-12-15 — Dell G15 Linux — Preserve optimized playback during the R2 cutover

Existing hero and offer videos keep their bundled playback variants and posters when their stored URLs move to the new Cloudflare account. The resolver recognizes both AXIS R2 origins and leaves other hosts and newly uploaded files on their existing delivery paths.

Changed paths: src/lib/optimized-media.ts and docs/WORK_LOG.md. Six targeted resolver checks passed, including Unicode URLs, both origins, and a foreign host. The read-only Firestore migration dry run identified 95 distinct legacy URLs across 12 documents. The candidate contains no Firestore writes or account changes. GitHub authenticated using the registered Dell G15 Linux SSH key.

Preview verification: Vercel served the feature branch with 24 loaded homepage images. The bundled desktop hero advanced playback and the bundled offer advanced playback after navigating to the offers section. Local TypeScript verification and diff checks passed. The old Vercel project was then disconnected from Git and its legacy public URLs blocked with a reversible project-specific firewall rule.

## 2026-12-15 — Dell G15 Linux — Prepare AXIS search indexing

Public SEO routes previously returned HTTP404. This candidate serves robots.txt with the canonical sitemap and generates sitemap.xml from the current public project and product catalogs. The home, catalogs and detail pages have official-domain canonicals, distinct Arabic titles and descriptions, and the homepage declares the English and Arabic website name. The admin retains its existing noindex response. Search Console ownership independently auto-verified under the new company Google account using the existing DNS record.

Changed paths: docs/WORK_LOG.md, src/app/layout.tsx, src/app/page.tsx, src/app/projects/page.tsx, src/app/projects/[slug]/page.tsx, src/app/products/page.tsx, src/app/products/[slug]/page.tsx, src/app/robots.ts, src/app/sitemap.ts, src/lib/site-seo.ts. TypeScript and diff checks passed. The registered Dell G15 Linux SSH key was verified. This entry prepares the candidate before live sitemap submission.

## 2026-12-15 — Dell G15 Linux — Publish a discoverable services page and brand identity

Add a public Arabic services page for interior design, architecture, fit-out and furniture with links to AXIS projects, products and consultation. The homepage and footer lead to the page, and the canonical URL is part of the sitemap. The homepage brand data associates the official site with the existing AXIS logo and the social profiles currently linked by the website. Egypt and Saudi Arabia are already listed as service markets on the site. Search ranking has not been measured for this candidate.

Changed paths: docs/WORK_LOG.md, src/app/page.tsx, src/app/services/page.tsx, src/app/sitemap.ts and src/components/shared/Footer.tsx. GitHub SSH verified as Dell G15 Linux. Pre-release browser verification is pending.

## 2026-12-15 — Dell G15 Linux — Address AXIS recording feedback and header-logo navigation

In the existing Firebase website project, added four engineering-plan consultation options after the original choices. Updated the existing five process steps to keep consultation first, make inspection conditional, then show design, revisions and delivery, with execution dependent on availability. Read back the source records and verified the public page renders both sets of changes. No consultation was submitted. Portfolio replacement, archived offer assets, Behance project selection, product photos and per-branch contact details await source assets or confirmation.

The partner cards now keep the logo zoom on hover without a link-like pointer or highlighted card. The header logo returns other pages to the homepage and scrolls the current homepage to the top, clearing the old section anchor and preserving modified-link behavior.

Changed paths: docs/WORK_LOG.md, src/app/globals.css, src/components/home/ClientsFloatingGrid.tsx, src/components/shared/Navbar.tsx. TypeScript and diff checks passed. GitHub authenticated using the registered Dell G15 Linux SSH key. The web changes require manual preview and live verification.

## 2026-12-15 — Dell G15 Linux — Link the confirmed Alexandria Facebook profile

The owner confirmed that the public Axis Design Studio | Alexandria Facebook page at /Architecture.decoration.design/ belongs to the same AXIS business. Added it to the existing homepage Organization sameAs array alongside the previously listed profiles. This changes website metadata only. The Facebook profile has not been edited and the search ranking effect is unknown.

Changed paths: docs/WORK_LOG.md and src/app/page.tsx. Diff check passed and the registered Dell G15 Linux SSH key was verified. Browser inspection of the preview and official homepage is required to verify the rendered Organization data.

## 2026-12-15 — Dell G15 Linux — Add AXIS Saudi WhatsApp contact

The owner confirmed +966 53 519 6080. Both public appSettings and productInquiry already stored that same number with a leading plus. Normalize both existing WhatsApp flows to digits-only wa.me URLs and keep their pre-filled messages. Add a site-wide footer contact link and an Organization contact point using the existing public settings, with the confirmed Saudi number as fallback.

Changed paths: docs/WORK_LOG.md, src/app/layout.tsx, src/app/page.tsx, src/app/products/[slug]/page.tsx, src/components/home/OffersSection.tsx, src/components/shared/Footer.tsx, src/lib/whatsapp.ts, and src/types/productInquiry.ts. TypeScript, diff checks and URL assertions passed. Registered Dell G15 Linux SSH key verified. No Firebase data mutation or WhatsApp message was sent. Preview verification of the footer, offer and product destinations is pending.

Preview FfRrWsTkQa6S2AkAvhNmxaRdtnNB failed before rendering due to the known Google Fonts import-map error in Next.js Turbopack (vercel/next.js issue 99114). Existing Cairo and IBM Plex Sans Arabic families and weights are now bundled using pinned Fontsource packages, eliminating the external Google Fonts build fetch. Additional changed paths: package.json, package-lock.json and src/app/globals.css; src/app/layout.tsx was already in the WhatsApp change set. The public website stays on the previous release until the corrected preview passes.

### 2026-12-15 — Offer archive ribbons and portrait playback (Dell G15 Linux)

The homepage archive previously displayed unlabelled cards. It now marks each card with the approved purple «عرض سابق» ribbon. The current offer's cover remains visible while playback is paused or waiting and is replaced after a video frame is presented. Prepared portrait videos fit their source ratio within the existing device-specific limits. Existing offers keep their layout when no prepared portrait dimensions are available. The WhatsApp button uses the approved «راسلنا على واتساب» copy and the existing settings link behavior.

Files: `src/components/home/OffersSection.tsx` and this log. The local design preview verified the ribbons and poster fallback through real browser scrolling and resume. The release diff passes `git diff --check`. The release branch build and its manual checks are pending. No production code deployment has occurred for this change. The media upload and offer transition are separate operations through the administration interface.

### 2026-12-15 — Homepage branch atlas candidate (Dell G15 Linux)

The homepage replaces its Leaflet map with the approved AXIS atlas. It opens focused on Saudi Arabia, shades its regions using the 13 exact figures chosen for the preview, and labels the Saudi figures as illustrative beside the legend. Other geographies retain the published-project counts when their locations can be resolved. Office flags still come from the website's existing public map records. The map has no numeric suffixes on places, and selecting a Saudi region keeps the current camera.

Files: `public/axis-atlas-geography.json`, `src/components/MapWrapper.tsx`, `src/components/atlas/BranchAtlas.tsx`, `src/components/atlas/atlas-data.ts`, `src/components/atlas/atlas-engine.d.ts`, `src/components/atlas/atlas-engine.js`, `src/components/atlas/atlas.css`, `src/components/atlas/locations.json`, and this log. Node equality checks confirmed all 13 illustrative values match the approved preview and their names match the geometry. The deployed candidate and public-domain smoke tests are pending. This branch does not update Firestore or the offer release.

Candidate follow-up (Dell G15 Linux): Browser verified the initial Saudi framing, all three existing office pins, six bands, Egypt drill-down and camera-preserving Makkah selection. At phone width, refreshing `/#branches-map` could restore a scroll position outside the lazy-loader's observation range. `src/components/MapWrapper.tsx` now loads on an explicit atlas hash as well as proximity. The updated candidate's mobile deep-link retest is pending. The first candidate passed TypeScript.

### 2026-12-15 — Remove the two lines above the branch map (Dell G15 Linux)

At the owner's request, the homepage atlas goes directly from its heading to its map frame. Removed the navigation instruction and illustrative-data sentence above the map, their unused styling, and the associated legend description reference. Changed files: `src/components/atlas/BranchAtlas.tsx`, `src/components/atlas/atlas.css`, and this log. The map's data, color bands, rendering, markers, interactions, and semantic group names are unchanged. Git diff checks passed; preview and production browser checks are pending.

Footer follow-up (Dell G15 Linux): `src/components/shared/Footer.tsx` replaces the Alexandria location and displayed Egyptian telephone with the ordered country list السعودية، مصر، لبنان، سوريا، الإمارات. The existing Saudi WhatsApp link is the only footer phone contact. The footer biography now describes the studio without repeating the country list. The shared footer applies to the projects page and the other public pages. Admin defaults and branch data were not edited. Preview and live checks are pending.

### 2026-12-16 — Saudi brand-search landing page (Dell G15 Linux)

Adds `/saudi-arabia` with confirmed portfolio links in Riyadh and Taif, a Saudi WhatsApp consultation link, and information about the design process. Home and Services link to it, and the canonical sitemap includes it. Homepage metadata gives the Saudi focus and the existing WebSite and Organization nodes now declare Axis Studio as an alternate brand name. Organization areaServed lists the five countries already listed on the public site. No rankings are asserted. Changed `src/app/page.tsx`, `src/app/saudi-arabia/page.tsx`, `src/app/services/page.tsx`, `src/app/sitemap.ts`, and this log. Verified live project titles and locations before linking. Candidate and live checks are pending.

Snippet follow-up (Dell G15 Linux): the owner showed a Google result using footer boilerplate. `src/components/shared/Footer.tsx` now renders Google's documented data-nosnippet attribute on the footer content wrapper. Homepage metadata provides a concise Saudi-focused description. Initial Saudi landing page preview passed navigation, metadata and structured-data checks. The footer attribute will be verified in the final candidate and on production.

Visual follow-up (Dell G15 Linux): `src/app/saudi-arabia/page.tsx` uses the site's white light-theme surface, an editorial photo from the Riyadh project, and image cards linking to the Riyadh and Taif work. Images are sourced from those public project galleries. The copy was shortened and the Saudi WhatsApp link stays near the heading. Visual verification is pending on the final preview.

### 2026-12-16 — Official homepage and Saudi services search hierarchy (Dell G15 Linux)

The homepage now uses an official-site title and a description with both brand spellings and Saudi service context. Its WebPage data connects the canonical root to the existing WebSite and Organization. The Saudi services page keeps its service-specific title and self-canonical and now links visibly back to Home, with matching BreadcrumbList and WebPage data tied to the same WebSite. Files: `src/app/page.tsx`, `src/app/saudi-arabia/page.tsx`, and this log. Preview and production smoke checks pending.

### 2026-12-16 — Official homepage brand-name variants (Dell G15 Linux)

The homepage WebSite and Organization now share one alternate-name list, adding Axis Design, أكسيس ستوديو and أكسيس ديزاين to the existing variants. The homepage description introduces the brand naturally and keeps the Saudi and Gulf service focus. Files: `src/app/page.tsx` and this log. Git diff checks passed. Preview and production verification pending.

### 2026-12-16 — Expand homepage aliases to twenty (Dell G15 Linux)

Expanded the homepage alternate-name list in `src/app/page.tsx` from five to twenty distinct spellings and Saudi-qualified variants, used by the existing WebSite and Organization nodes. The canonical and preferred site name remain the official homepage and Axis Design Studio. Source check passed for 20 distinct entries. Preview and live checks are pending.

### 2026-12-16 — Mohamed Nawar and 50 brand search queries (Dell G15 Linux)

The homepage visibly connects Mohamed Nawar (محمد نوار) to Axis Design Studio with his public professional profile, and the homepage schema identifies him as a person affiliated with the organization. `docs/BRAND_SEARCH_QUERIES.md` contains 50 distinct tracking queries and an exact-match case-insensitive filter for Search Console, including the person's name, the provided typo and variants for Saudi Arabia. Existing company aliases remain in their site-name fields. Files: `src/app/page.tsx`, `docs/BRAND_SEARCH_QUERIES.md`, and this log. Local checks confirmed 50 unique terms and that the filter matches them all. Preview and live validation pending.

Search tracking follow-up (Dell G15 Linux): the 50-term list explicitly includes the full official name and standalone Axis as baseline terms. Confirmed the exact-match filter accepts all 50 entries. Only `docs/BRAND_SEARCH_QUERIES.md` and this log changed in this follow-up.
