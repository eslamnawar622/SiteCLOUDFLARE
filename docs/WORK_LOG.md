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

### 2026-12-21 — Dell G15 Linux — Arabic project directory and Saudi search

The former flat public project list now opens by type, then project, then Arabic room galleries. Single-space projects show photos immediately. Each gallery opens a modal above the site controls with next, previous, keyboard and touch navigation. Existing CMS slugs take priority. Imported projects use a static manifest and do not sync with Drive. Legacy galleries without room labels stay intact. The Saudi services page links to two Jeddah apartments and an Al Ahsa cafe. The sitemap, canonical links, search previews, breadcrumb and image data expose individual destinations to crawlers. The old public Vercel hostname redirects these routes to the official domain.

Verified on a local production build with TypeScript, targeted ESLint, 11 passing tests and 94 distinct sitemap page titles. Checked canonical links, H1s, JSON-LD and unknown paths. Tested desktop and mobile viewport navigation, opening, advancing and closing Dar Al Naht game room photos. Physical touch devices and Google indexing remain unverified. No changes to Firebase data, permissions, uploads, billing or admin. Authenticated editor save testing remains separate. Production deployment pending at commit time.

Changed source paths and log

- `next.config.ts`
- `src/app/projects/[slug]/page.tsx`
- `src/app/projects/[slug]/rooms/[room]/page.tsx`
- `src/app/projects/category/[category]/page.tsx`
- `src/app/projects/page.tsx`
- `src/app/saudi-arabia/page.tsx`
- `src/app/sitemap.ts`
- `src/components/projects/Directory.tsx`
- `src/components/projects/ImageMagnifier.tsx`
- `src/components/projects/ProjectGalleryLightbox.tsx`
- `src/components/projects/ProjectView.tsx`
- `src/components/shared/PreparedImage.tsx`
- `src/lib/project-directory.ts`
- `src/lib/project-photos.json`
- `src/lib/project-portfolio.ts`
- `tests/project-directory.mjs`
- `docs/WORK_LOG.md`

<details><summary>Validated WebP derivatives (1232 paths)</summary>

```text
public/portfolio/0054a916f19eed33c94b-sm.webp
public/portfolio/0054a916f19eed33c94b.webp
public/portfolio/0059d067790d55cb68e9-sm.webp
public/portfolio/0059d067790d55cb68e9.webp
public/portfolio/00aea56f053ce1f55919-sm.webp
public/portfolio/00aea56f053ce1f55919.webp
public/portfolio/00d87e23021d8d66bc3d-sm.webp
public/portfolio/00d87e23021d8d66bc3d.webp
public/portfolio/00eb74bd99cb522c3c49-sm.webp
public/portfolio/00eb74bd99cb522c3c49.webp
public/portfolio/0169e93828c7ce79bbc3-sm.webp
public/portfolio/0169e93828c7ce79bbc3.webp
public/portfolio/01b3b5012a9a25929b71-sm.webp
public/portfolio/01b3b5012a9a25929b71.webp
public/portfolio/01d3412b90f46cf9a2ad-sm.webp
public/portfolio/01d3412b90f46cf9a2ad.webp
public/portfolio/0245200a2d3381f1e918-sm.webp
public/portfolio/0245200a2d3381f1e918.webp
public/portfolio/026983afe2f5e0bdf1a6-sm.webp
public/portfolio/026983afe2f5e0bdf1a6.webp
public/portfolio/02f2d6e4eeab31eb4812-sm.webp
public/portfolio/02f2d6e4eeab31eb4812.webp
public/portfolio/030d941ee228df25116c-sm.webp
public/portfolio/030d941ee228df25116c.webp
public/portfolio/0323b972cff27e55919b-sm.webp
public/portfolio/0323b972cff27e55919b.webp
public/portfolio/033c46c55ea943f072b5-sm.webp
public/portfolio/033c46c55ea943f072b5.webp
public/portfolio/038395cebe983df1f67d-sm.webp
public/portfolio/038395cebe983df1f67d.webp
public/portfolio/041a91601234130a9edb-sm.webp
public/portfolio/041a91601234130a9edb.webp
public/portfolio/048c528800da56685e5d-sm.webp
public/portfolio/048c528800da56685e5d.webp
public/portfolio/05788dace75e65e64fd1-sm.webp
public/portfolio/05788dace75e65e64fd1.webp
public/portfolio/05818be3bcf8263dfa71-sm.webp
public/portfolio/05818be3bcf8263dfa71.webp
public/portfolio/061fdbcbc8dee859adb8-sm.webp
public/portfolio/061fdbcbc8dee859adb8.webp
public/portfolio/0664a462e44cd8c0eb50-sm.webp
public/portfolio/0664a462e44cd8c0eb50.webp
public/portfolio/06929967a58e5a6ed7b8-sm.webp
public/portfolio/06929967a58e5a6ed7b8.webp
public/portfolio/077a4b7ed7c10b794d36-sm.webp
public/portfolio/077a4b7ed7c10b794d36.webp
public/portfolio/08339e90908ac2f159cb-sm.webp
public/portfolio/08339e90908ac2f159cb.webp
public/portfolio/08d16d6d8d464323f95a-sm.webp
public/portfolio/08d16d6d8d464323f95a.webp
public/portfolio/08f36cac956e66598441-sm.webp
public/portfolio/08f36cac956e66598441.webp
public/portfolio/08fd26ad8a0c6585eda2-sm.webp
public/portfolio/08fd26ad8a0c6585eda2.webp
public/portfolio/0943b415ba63510e992e-sm.webp
public/portfolio/0943b415ba63510e992e.webp
public/portfolio/0a03fdc7085397a7e62f-sm.webp
public/portfolio/0a03fdc7085397a7e62f.webp
public/portfolio/0ac79ae9ff92b9d94fbf-sm.webp
public/portfolio/0ac79ae9ff92b9d94fbf.webp
public/portfolio/0ad1868f36eb550f3f4b-sm.webp
public/portfolio/0ad1868f36eb550f3f4b.webp
public/portfolio/0c8d9876a020bda66097-sm.webp
public/portfolio/0c8d9876a020bda66097.webp
public/portfolio/0caa079870cfa180c754-sm.webp
public/portfolio/0caa079870cfa180c754.webp
public/portfolio/0cc7d684a4f6b273e9bd-sm.webp
public/portfolio/0cc7d684a4f6b273e9bd.webp
public/portfolio/0cdbfc342fbfe3d33daa-sm.webp
public/portfolio/0cdbfc342fbfe3d33daa.webp
public/portfolio/0cf6ef1c5a56a854871f-sm.webp
public/portfolio/0cf6ef1c5a56a854871f.webp
public/portfolio/0d008774f80820c653df-sm.webp
public/portfolio/0d008774f80820c653df.webp
public/portfolio/0d08b59ca054839f3e9e-sm.webp
public/portfolio/0d08b59ca054839f3e9e.webp
public/portfolio/0d638b587d9d66a74dab-sm.webp
public/portfolio/0d638b587d9d66a74dab.webp
public/portfolio/0d922b6139c15cc7dbfa-sm.webp
public/portfolio/0d922b6139c15cc7dbfa.webp
public/portfolio/0da4e73ecef99761717f-sm.webp
public/portfolio/0da4e73ecef99761717f.webp
public/portfolio/0dd758a6e5b5f6330547-sm.webp
public/portfolio/0dd758a6e5b5f6330547.webp
public/portfolio/0e392f1cd5553aff15c1-sm.webp
public/portfolio/0e392f1cd5553aff15c1.webp
public/portfolio/0e6586e84aa5b06465ae-sm.webp
public/portfolio/0e6586e84aa5b06465ae.webp
public/portfolio/0e6f4fec185103a96563-sm.webp
public/portfolio/0e6f4fec185103a96563.webp
public/portfolio/0e7edce3a350b1fefa85-sm.webp
public/portfolio/0e7edce3a350b1fefa85.webp
public/portfolio/0f239829d3a9ab0f55f7-sm.webp
public/portfolio/0f239829d3a9ab0f55f7.webp
public/portfolio/1055f7638b2dae12123b-sm.webp
public/portfolio/1055f7638b2dae12123b.webp
public/portfolio/11ab1cef1fd49045c2eb-sm.webp
public/portfolio/11ab1cef1fd49045c2eb.webp
public/portfolio/124ef7f0e53061d6a346-sm.webp
public/portfolio/124ef7f0e53061d6a346.webp
public/portfolio/124f1087c4447bfa2188-sm.webp
public/portfolio/124f1087c4447bfa2188.webp
public/portfolio/1256ee367de76fdc898e-sm.webp
public/portfolio/1256ee367de76fdc898e.webp
public/portfolio/12cd70a00feba663d71e-sm.webp
public/portfolio/12cd70a00feba663d71e.webp
public/portfolio/13053b8b076e3dfa2eba-sm.webp
public/portfolio/13053b8b076e3dfa2eba.webp
public/portfolio/1311b52253069456872f-sm.webp
public/portfolio/1311b52253069456872f.webp
public/portfolio/135907d1528e323ef9e7-sm.webp
public/portfolio/135907d1528e323ef9e7.webp
public/portfolio/139854b49071717aec4a-sm.webp
public/portfolio/139854b49071717aec4a.webp
public/portfolio/13adeaac7ba3ce16d7d9-sm.webp
public/portfolio/13adeaac7ba3ce16d7d9.webp
public/portfolio/14555c7c91e5bfa1cde3-sm.webp
public/portfolio/14555c7c91e5bfa1cde3.webp
public/portfolio/162cf48c3f1a2c23df7c-sm.webp
public/portfolio/162cf48c3f1a2c23df7c.webp
public/portfolio/1842ab0649d382454eef-sm.webp
public/portfolio/1842ab0649d382454eef.webp
public/portfolio/18886084c4ae67106078-sm.webp
public/portfolio/18886084c4ae67106078.webp
public/portfolio/191b7edb297f795a9732-sm.webp
public/portfolio/191b7edb297f795a9732.webp
public/portfolio/1928e04f3e6f05bb8f36-sm.webp
public/portfolio/1928e04f3e6f05bb8f36.webp
public/portfolio/198c8bbd74bfcf8fbcfd-sm.webp
public/portfolio/198c8bbd74bfcf8fbcfd.webp
public/portfolio/19b4b836be3e4b179b8c-sm.webp
public/portfolio/19b4b836be3e4b179b8c.webp
public/portfolio/1a55c22e230dd98a1a6c-sm.webp
public/portfolio/1a55c22e230dd98a1a6c.webp
public/portfolio/1a965a96019dba6c0f4c-sm.webp
public/portfolio/1a965a96019dba6c0f4c.webp
public/portfolio/1b0dfced53c3c5b121b2-sm.webp
public/portfolio/1b0dfced53c3c5b121b2.webp
public/portfolio/1b84609322b18325427a-sm.webp
public/portfolio/1b84609322b18325427a.webp
public/portfolio/1bdb1b469ad0f9b34077-sm.webp
public/portfolio/1bdb1b469ad0f9b34077.webp
public/portfolio/1c2a82b5b22dc8b59287-sm.webp
public/portfolio/1c2a82b5b22dc8b59287.webp
public/portfolio/1c41da5844301c0f5ff7-sm.webp
public/portfolio/1c41da5844301c0f5ff7.webp
public/portfolio/1ca5e64c6ef0a3558da6-sm.webp
public/portfolio/1ca5e64c6ef0a3558da6.webp
public/portfolio/1cab0c0eeb59d81dd0d4-sm.webp
public/portfolio/1cab0c0eeb59d81dd0d4.webp
public/portfolio/1caf8217786cd0bebd65-sm.webp
public/portfolio/1caf8217786cd0bebd65.webp
public/portfolio/1cb86e73fdf28e1e1a42-sm.webp
public/portfolio/1cb86e73fdf28e1e1a42.webp
public/portfolio/1cba5c091a635026a45e-sm.webp
public/portfolio/1cba5c091a635026a45e.webp
public/portfolio/1ce26534f64149a32feb-sm.webp
public/portfolio/1ce26534f64149a32feb.webp
public/portfolio/1da681ea47abb4c31ca9-sm.webp
public/portfolio/1da681ea47abb4c31ca9.webp
public/portfolio/1ddd34e29234b8703189-sm.webp
public/portfolio/1ddd34e29234b8703189.webp
public/portfolio/1e6a26a7123007922ad5-sm.webp
public/portfolio/1e6a26a7123007922ad5.webp
public/portfolio/1e7bf2a15851c36d2c90-sm.webp
public/portfolio/1e7bf2a15851c36d2c90.webp
public/portfolio/1ed4ca0542b08e56c210-sm.webp
public/portfolio/1ed4ca0542b08e56c210.webp
public/portfolio/1fd000d81afc421f68f8-sm.webp
public/portfolio/1fd000d81afc421f68f8.webp
public/portfolio/201b6d274cc1839b063e-sm.webp
public/portfolio/201b6d274cc1839b063e.webp
public/portfolio/20a293ada2e0745c3a76-sm.webp
public/portfolio/20a293ada2e0745c3a76.webp
public/portfolio/20df8735b93aab97ea8d-sm.webp
public/portfolio/20df8735b93aab97ea8d.webp
public/portfolio/210177ca4b4b7ca8a9a7-sm.webp
public/portfolio/210177ca4b4b7ca8a9a7.webp
public/portfolio/216d6c05e0bbd949dbd9-sm.webp
public/portfolio/216d6c05e0bbd949dbd9.webp
public/portfolio/22f92e7dba4ea5cdd499-sm.webp
public/portfolio/22f92e7dba4ea5cdd499.webp
public/portfolio/23296e9089e43221994d-sm.webp
public/portfolio/23296e9089e43221994d.webp
public/portfolio/23775a786880ff6d318d-sm.webp
public/portfolio/23775a786880ff6d318d.webp
public/portfolio/2452c76c6f1f9e5a0509-sm.webp
public/portfolio/2452c76c6f1f9e5a0509.webp
public/portfolio/24aeba9f35f25d160656-sm.webp
public/portfolio/24aeba9f35f25d160656.webp
public/portfolio/24bd35bbe9d136d05fdd-sm.webp
public/portfolio/24bd35bbe9d136d05fdd.webp
public/portfolio/25522630c300914d60a0-sm.webp
public/portfolio/25522630c300914d60a0.webp
public/portfolio/2559aa0a0298ebfbada3-sm.webp
public/portfolio/2559aa0a0298ebfbada3.webp
public/portfolio/258ec6b077152265e034-sm.webp
public/portfolio/258ec6b077152265e034.webp
public/portfolio/26c1ca580e89964c3158-sm.webp
public/portfolio/26c1ca580e89964c3158.webp
public/portfolio/26c67263e730a60c4a39-sm.webp
public/portfolio/26c67263e730a60c4a39.webp
public/portfolio/27ed2dab0193cd5a3793-sm.webp
public/portfolio/27ed2dab0193cd5a3793.webp
public/portfolio/28136f9135d6dd14ab50-sm.webp
public/portfolio/28136f9135d6dd14ab50.webp
public/portfolio/2aa14409fab3a9367551-sm.webp
public/portfolio/2aa14409fab3a9367551.webp
public/portfolio/2ba01514f8f4435cea50-sm.webp
public/portfolio/2ba01514f8f4435cea50.webp
public/portfolio/2c392a925756314bd5ac-sm.webp
public/portfolio/2c392a925756314bd5ac.webp
public/portfolio/2c47b291b02cadceae06-sm.webp
public/portfolio/2c47b291b02cadceae06.webp
public/portfolio/2c60e2b7972102edfed7-sm.webp
public/portfolio/2c60e2b7972102edfed7.webp
public/portfolio/2c9976e431ff0b4eb14b-sm.webp
public/portfolio/2c9976e431ff0b4eb14b.webp
public/portfolio/2cae4135a92991ec13a1-sm.webp
public/portfolio/2cae4135a92991ec13a1.webp
public/portfolio/2cc2ef853e3107eceb6e-sm.webp
public/portfolio/2cc2ef853e3107eceb6e.webp
public/portfolio/2cc6b56322a73bc7073a-sm.webp
public/portfolio/2cc6b56322a73bc7073a.webp
public/portfolio/2ceb12bc4e72f07b734b-sm.webp
public/portfolio/2ceb12bc4e72f07b734b.webp
public/portfolio/2cf6f002a88ea63889e7-sm.webp
public/portfolio/2cf6f002a88ea63889e7.webp
public/portfolio/2de14f57b687410c7d0e-sm.webp
public/portfolio/2de14f57b687410c7d0e.webp
public/portfolio/2de3166eebfe53a25c14-sm.webp
public/portfolio/2de3166eebfe53a25c14.webp
public/portfolio/2e3d03c429967447dfbb-sm.webp
public/portfolio/2e3d03c429967447dfbb.webp
public/portfolio/2e74f1ccea226356db0d-sm.webp
public/portfolio/2e74f1ccea226356db0d.webp
public/portfolio/2f41ad2223be06c1d64e-sm.webp
public/portfolio/2f41ad2223be06c1d64e.webp
public/portfolio/2fc042c337523971b691-sm.webp
public/portfolio/2fc042c337523971b691.webp
public/portfolio/3044c73d77293ba7199f-sm.webp
public/portfolio/3044c73d77293ba7199f.webp
public/portfolio/304f4576a7e62431e6bc-sm.webp
public/portfolio/304f4576a7e62431e6bc.webp
public/portfolio/306eaa09cd116d26eddb-sm.webp
public/portfolio/306eaa09cd116d26eddb.webp
public/portfolio/3080495723f346fa4557-sm.webp
public/portfolio/3080495723f346fa4557.webp
public/portfolio/30e377e6648103f7025e-sm.webp
public/portfolio/30e377e6648103f7025e.webp
public/portfolio/31711f8ec4f655d257cb-sm.webp
public/portfolio/31711f8ec4f655d257cb.webp
public/portfolio/31d2b481cf34a4a33442-sm.webp
public/portfolio/31d2b481cf34a4a33442.webp
public/portfolio/32a54cac3d1197853bcd-sm.webp
public/portfolio/32a54cac3d1197853bcd.webp
public/portfolio/331acdc82067af2f38c2-sm.webp
public/portfolio/331acdc82067af2f38c2.webp
public/portfolio/341140f799b19685b580-sm.webp
public/portfolio/341140f799b19685b580.webp
public/portfolio/35c7d40e05b3a4e3b160-sm.webp
public/portfolio/35c7d40e05b3a4e3b160.webp
public/portfolio/369e951e4c1ab3b6654d-sm.webp
public/portfolio/369e951e4c1ab3b6654d.webp
public/portfolio/37933a94772537c18efd-sm.webp
public/portfolio/37933a94772537c18efd.webp
public/portfolio/37ec05cb742e768a6691-sm.webp
public/portfolio/37ec05cb742e768a6691.webp
public/portfolio/3805abec5766a71de484-sm.webp
public/portfolio/3805abec5766a71de484.webp
public/portfolio/38155cb5611e696f3db0-sm.webp
public/portfolio/38155cb5611e696f3db0.webp
public/portfolio/384ea7d8f359aaf138ce-sm.webp
public/portfolio/384ea7d8f359aaf138ce.webp
public/portfolio/38a847a8fbb04617b9fd-sm.webp
public/portfolio/38a847a8fbb04617b9fd.webp
public/portfolio/38b9ff9b31d554b93ddf-sm.webp
public/portfolio/38b9ff9b31d554b93ddf.webp
public/portfolio/3a2c3f881047e7e2d337-sm.webp
public/portfolio/3a2c3f881047e7e2d337.webp
public/portfolio/3a43724a360e2557bbe0-sm.webp
public/portfolio/3a43724a360e2557bbe0.webp
public/portfolio/3a511a668ef4c2be238c-sm.webp
public/portfolio/3a511a668ef4c2be238c.webp
public/portfolio/3ab2a8be1ac517a43f6f-sm.webp
public/portfolio/3ab2a8be1ac517a43f6f.webp
public/portfolio/3b23e7df03d73121d69f-sm.webp
public/portfolio/3b23e7df03d73121d69f.webp
public/portfolio/3b5de6dc9791c6216963-sm.webp
public/portfolio/3b5de6dc9791c6216963.webp
public/portfolio/3bcf1361fac2a36623a5-sm.webp
public/portfolio/3bcf1361fac2a36623a5.webp
public/portfolio/3bd65f58bc6f67deb257-sm.webp
public/portfolio/3bd65f58bc6f67deb257.webp
public/portfolio/3c1b2eda4c49c28bd655-sm.webp
public/portfolio/3c1b2eda4c49c28bd655.webp
public/portfolio/3c6e7933d3785225516d-sm.webp
public/portfolio/3c6e7933d3785225516d.webp
public/portfolio/3c8b94be8cc9953a473a-sm.webp
public/portfolio/3c8b94be8cc9953a473a.webp
public/portfolio/3d1cc5c03ec024cb658a-sm.webp
public/portfolio/3d1cc5c03ec024cb658a.webp
public/portfolio/3db4681d8c6d48e910fb-sm.webp
public/portfolio/3db4681d8c6d48e910fb.webp
public/portfolio/3dca5850272cb2725105-sm.webp
public/portfolio/3dca5850272cb2725105.webp
public/portfolio/3dfebe80517ae67a9d88-sm.webp
public/portfolio/3dfebe80517ae67a9d88.webp
public/portfolio/3e7de8469ac77a76805f-sm.webp
public/portfolio/3e7de8469ac77a76805f.webp
public/portfolio/3f9dd2c050d282a328e9-sm.webp
public/portfolio/3f9dd2c050d282a328e9.webp
public/portfolio/40256647c34f697b551c-sm.webp
public/portfolio/40256647c34f697b551c.webp
public/portfolio/4025c78c4908ad5d5f55-sm.webp
public/portfolio/4025c78c4908ad5d5f55.webp
public/portfolio/4082fe2ecbd2531fd44f-sm.webp
public/portfolio/4082fe2ecbd2531fd44f.webp
public/portfolio/40c10c9d0dc43785856d-sm.webp
public/portfolio/40c10c9d0dc43785856d.webp
public/portfolio/4138a33dc1977c256ccb-sm.webp
public/portfolio/4138a33dc1977c256ccb.webp
public/portfolio/41ffe0f2e0180e0e6471-sm.webp
public/portfolio/41ffe0f2e0180e0e6471.webp
public/portfolio/4236943218981fc33924-sm.webp
public/portfolio/4236943218981fc33924.webp
public/portfolio/42529c355d78bf8a368b-sm.webp
public/portfolio/42529c355d78bf8a368b.webp
public/portfolio/42b11518b8af8d009652-sm.webp
public/portfolio/42b11518b8af8d009652.webp
public/portfolio/42fba05b2d15e8a47a41-sm.webp
public/portfolio/42fba05b2d15e8a47a41.webp
public/portfolio/4321cf445c47c663b086-sm.webp
public/portfolio/4321cf445c47c663b086.webp
public/portfolio/448c9ff9f59067f072e5-sm.webp
public/portfolio/448c9ff9f59067f072e5.webp
public/portfolio/44bcf06fe40313eba49f-sm.webp
public/portfolio/44bcf06fe40313eba49f.webp
public/portfolio/456abebb3c206a5cdc77-sm.webp
public/portfolio/456abebb3c206a5cdc77.webp
public/portfolio/456da1c9ea2bc51c6506-sm.webp
public/portfolio/456da1c9ea2bc51c6506.webp
public/portfolio/45cedf63ba6f3be76888-sm.webp
public/portfolio/45cedf63ba6f3be76888.webp
public/portfolio/45dabb1977cb8259fa05-sm.webp
public/portfolio/45dabb1977cb8259fa05.webp
public/portfolio/461cac86cad0110342bc-sm.webp
public/portfolio/461cac86cad0110342bc.webp
public/portfolio/46dfdd8a0f60789dde72-sm.webp
public/portfolio/46dfdd8a0f60789dde72.webp
public/portfolio/472fc2a281ca4030cee7-sm.webp
public/portfolio/472fc2a281ca4030cee7.webp
public/portfolio/481e43721a5c1636865a-sm.webp
public/portfolio/481e43721a5c1636865a.webp
public/portfolio/4858bf7c58f7cde5b85a-sm.webp
public/portfolio/4858bf7c58f7cde5b85a.webp
public/portfolio/48cc9c6aeb560e58f88d-sm.webp
public/portfolio/48cc9c6aeb560e58f88d.webp
public/portfolio/4970f31a5e125893e80f-sm.webp
public/portfolio/4970f31a5e125893e80f.webp
public/portfolio/49f5fc75e22c492aaf61-sm.webp
public/portfolio/49f5fc75e22c492aaf61.webp
public/portfolio/4abc4a71977e7fa7e225-sm.webp
public/portfolio/4abc4a71977e7fa7e225.webp
public/portfolio/4ad154a0f62c39cb7231-sm.webp
public/portfolio/4ad154a0f62c39cb7231.webp
public/portfolio/4ad6d303b6ee91e162f3-sm.webp
public/portfolio/4ad6d303b6ee91e162f3.webp
public/portfolio/4b3c72e7cd3d9c41c95d-sm.webp
public/portfolio/4b3c72e7cd3d9c41c95d.webp
public/portfolio/4bb3aed9349bd2e0abc1-sm.webp
public/portfolio/4bb3aed9349bd2e0abc1.webp
public/portfolio/4bbc4809ad99d19a0980-sm.webp
public/portfolio/4bbc4809ad99d19a0980.webp
public/portfolio/4c384fb2f4be9a840293-sm.webp
public/portfolio/4c384fb2f4be9a840293.webp
public/portfolio/4cccfe16f8efcad4af5a-sm.webp
public/portfolio/4cccfe16f8efcad4af5a.webp
public/portfolio/4cf5bb5963f91feac181-sm.webp
public/portfolio/4cf5bb5963f91feac181.webp
public/portfolio/4d8a0bd384b887ee8e10-sm.webp
public/portfolio/4d8a0bd384b887ee8e10.webp
public/portfolio/4d94d0ea47d5ea062dac-sm.webp
public/portfolio/4d94d0ea47d5ea062dac.webp
public/portfolio/4dcfa92b27c3a7376fed-sm.webp
public/portfolio/4dcfa92b27c3a7376fed.webp
public/portfolio/4e3bcfa50d62fe444180-sm.webp
public/portfolio/4e3bcfa50d62fe444180.webp
public/portfolio/4e582b4292143d56eea5-sm.webp
public/portfolio/4e582b4292143d56eea5.webp
public/portfolio/4e6ab0039a887a7680a3-sm.webp
public/portfolio/4e6ab0039a887a7680a3.webp
public/portfolio/4e8304ea961a8bca2f1c-sm.webp
public/portfolio/4e8304ea961a8bca2f1c.webp
public/portfolio/4ea9484c117f1c28c996-sm.webp
public/portfolio/4ea9484c117f1c28c996.webp
public/portfolio/4ec0b35064886defb5bd-sm.webp
public/portfolio/4ec0b35064886defb5bd.webp
public/portfolio/4ee23382857a839baeb4-sm.webp
public/portfolio/4ee23382857a839baeb4.webp
public/portfolio/4eefbc822239e13171d7-sm.webp
public/portfolio/4eefbc822239e13171d7.webp
public/portfolio/4f0865aaa3265baa3baf-sm.webp
public/portfolio/4f0865aaa3265baa3baf.webp
public/portfolio/4f104039ca21eda6d272-sm.webp
public/portfolio/4f104039ca21eda6d272.webp
public/portfolio/4f147e61b934e4664fb4-sm.webp
public/portfolio/4f147e61b934e4664fb4.webp
public/portfolio/4f2655d187e101f129ff-sm.webp
public/portfolio/4f2655d187e101f129ff.webp
public/portfolio/4f635cf2af847cd150d8-sm.webp
public/portfolio/4f635cf2af847cd150d8.webp
public/portfolio/4f9ce6636ba982b7568c-sm.webp
public/portfolio/4f9ce6636ba982b7568c.webp
public/portfolio/4fc8bce15a92ace85f64-sm.webp
public/portfolio/4fc8bce15a92ace85f64.webp
public/portfolio/500859f5765cbb227e13-sm.webp
public/portfolio/500859f5765cbb227e13.webp
public/portfolio/500a082427f0ad8a4690-sm.webp
public/portfolio/500a082427f0ad8a4690.webp
public/portfolio/50e36d079e78dd21dfcf-sm.webp
public/portfolio/50e36d079e78dd21dfcf.webp
public/portfolio/5159ef1cbaee5b6d796f-sm.webp
public/portfolio/5159ef1cbaee5b6d796f.webp
public/portfolio/51a3c276deac2937537c-sm.webp
public/portfolio/51a3c276deac2937537c.webp
public/portfolio/51bac68384b0df055cbb-sm.webp
public/portfolio/51bac68384b0df055cbb.webp
public/portfolio/530e155d157259d52851-sm.webp
public/portfolio/530e155d157259d52851.webp
public/portfolio/533585901e3476947038-sm.webp
public/portfolio/533585901e3476947038.webp
public/portfolio/54342ca024966181d730-sm.webp
public/portfolio/54342ca024966181d730.webp
public/portfolio/545cf1a0383f4b310487-sm.webp
public/portfolio/545cf1a0383f4b310487.webp
public/portfolio/54ae087fc993218dc1ec-sm.webp
public/portfolio/54ae087fc993218dc1ec.webp
public/portfolio/5598ad8d99ded6c3457d-sm.webp
public/portfolio/5598ad8d99ded6c3457d.webp
public/portfolio/55ea8c92146e138c7865-sm.webp
public/portfolio/55ea8c92146e138c7865.webp
public/portfolio/56cf20f7c395db1876ca-sm.webp
public/portfolio/56cf20f7c395db1876ca.webp
public/portfolio/56ea43383fa5513e0d18-sm.webp
public/portfolio/56ea43383fa5513e0d18.webp
public/portfolio/57e20d76d2a6c960a622-sm.webp
public/portfolio/57e20d76d2a6c960a622.webp
public/portfolio/5acf17f410fd41425ed0-sm.webp
public/portfolio/5acf17f410fd41425ed0.webp
public/portfolio/5b6a23bdb0a9ade7fe87-sm.webp
public/portfolio/5b6a23bdb0a9ade7fe87.webp
public/portfolio/5b7a48ae34289c486a0c-sm.webp
public/portfolio/5b7a48ae34289c486a0c.webp
public/portfolio/5b8cc89d3d5ef91860c9-sm.webp
public/portfolio/5b8cc89d3d5ef91860c9.webp
public/portfolio/5c004e11b8e63c2ed39c-sm.webp
public/portfolio/5c004e11b8e63c2ed39c.webp
public/portfolio/5cb1c877232d910dd8f5-sm.webp
public/portfolio/5cb1c877232d910dd8f5.webp
public/portfolio/5d00a719601e93f7900a-sm.webp
public/portfolio/5d00a719601e93f7900a.webp
public/portfolio/5da1fa03cacad21b69a0-sm.webp
public/portfolio/5da1fa03cacad21b69a0.webp
public/portfolio/5de26133bd010c438c10-sm.webp
public/portfolio/5de26133bd010c438c10.webp
public/portfolio/5e282f50ebda2c124ec2-sm.webp
public/portfolio/5e282f50ebda2c124ec2.webp
public/portfolio/5e3605b2fc7b092f7109-sm.webp
public/portfolio/5e3605b2fc7b092f7109.webp
public/portfolio/5e6395dad81f5804e0e6-sm.webp
public/portfolio/5e6395dad81f5804e0e6.webp
public/portfolio/5f684ff7c889d06ccaf0-sm.webp
public/portfolio/5f684ff7c889d06ccaf0.webp
public/portfolio/5f9ef26c294f3f39f6e1-sm.webp
public/portfolio/5f9ef26c294f3f39f6e1.webp
public/portfolio/5fa466568b6081dc8dba-sm.webp
public/portfolio/5fa466568b6081dc8dba.webp
public/portfolio/6053a073ef7685f0e722-sm.webp
public/portfolio/6053a073ef7685f0e722.webp
public/portfolio/60546ce6297c95b015a4-sm.webp
public/portfolio/60546ce6297c95b015a4.webp
public/portfolio/6120286cd9dc17df0795-sm.webp
public/portfolio/6120286cd9dc17df0795.webp
public/portfolio/616b0a8fdaee7836c2cf-sm.webp
public/portfolio/616b0a8fdaee7836c2cf.webp
public/portfolio/61afc5d3d64095451a49-sm.webp
public/portfolio/61afc5d3d64095451a49.webp
public/portfolio/620992ecaf274b325064-sm.webp
public/portfolio/620992ecaf274b325064.webp
public/portfolio/631eceb4c4b54f6a0885-sm.webp
public/portfolio/631eceb4c4b54f6a0885.webp
public/portfolio/63b59539194f91867681-sm.webp
public/portfolio/63b59539194f91867681.webp
public/portfolio/63f5356b0528efe7ba9d-sm.webp
public/portfolio/63f5356b0528efe7ba9d.webp
public/portfolio/649d96eb4273d973f954-sm.webp
public/portfolio/649d96eb4273d973f954.webp
public/portfolio/64c08d6e1e43832eec3e-sm.webp
public/portfolio/64c08d6e1e43832eec3e.webp
public/portfolio/65b91c3857625e318a76-sm.webp
public/portfolio/65b91c3857625e318a76.webp
public/portfolio/65cf8deeea8c4df8cf1c-sm.webp
public/portfolio/65cf8deeea8c4df8cf1c.webp
public/portfolio/66c1a6ff3fda22cbd430-sm.webp
public/portfolio/66c1a6ff3fda22cbd430.webp
public/portfolio/671068d6fcb8476c9794-sm.webp
public/portfolio/671068d6fcb8476c9794.webp
public/portfolio/675179c39628e414fbe3-sm.webp
public/portfolio/675179c39628e414fbe3.webp
public/portfolio/67a25ddd4202766e6a17-sm.webp
public/portfolio/67a25ddd4202766e6a17.webp
public/portfolio/67ae94717825e0c936fc-sm.webp
public/portfolio/67ae94717825e0c936fc.webp
public/portfolio/682f9da34363e1e2b1c0-sm.webp
public/portfolio/682f9da34363e1e2b1c0.webp
public/portfolio/68af8253f03fc1b0cbbc-sm.webp
public/portfolio/68af8253f03fc1b0cbbc.webp
public/portfolio/68b7c4269266ea58028b-sm.webp
public/portfolio/68b7c4269266ea58028b.webp
public/portfolio/68ef2b1532ab6a64d425-sm.webp
public/portfolio/68ef2b1532ab6a64d425.webp
public/portfolio/69ebb489c0531a00e434-sm.webp
public/portfolio/69ebb489c0531a00e434.webp
public/portfolio/69f59dff47fb4c29ddb3-sm.webp
public/portfolio/69f59dff47fb4c29ddb3.webp
public/portfolio/6a0e7dee5061e7735787-sm.webp
public/portfolio/6a0e7dee5061e7735787.webp
public/portfolio/6a16d82146da125d9fa8-sm.webp
public/portfolio/6a16d82146da125d9fa8.webp
public/portfolio/6a6b12bd1c99ae7d1fd2-sm.webp
public/portfolio/6a6b12bd1c99ae7d1fd2.webp
public/portfolio/6a8b6dff8b178c0b11ce-sm.webp
public/portfolio/6a8b6dff8b178c0b11ce.webp
public/portfolio/6aa493c05f006eab5b8b-sm.webp
public/portfolio/6aa493c05f006eab5b8b.webp
public/portfolio/6aab1de99747cb2eae92-sm.webp
public/portfolio/6aab1de99747cb2eae92.webp
public/portfolio/6ad0fdd4eed204336fa0-sm.webp
public/portfolio/6ad0fdd4eed204336fa0.webp
public/portfolio/6ad7464bbd88b64cac77-sm.webp
public/portfolio/6ad7464bbd88b64cac77.webp
public/portfolio/6ae9f717d8a9266c1df6-sm.webp
public/portfolio/6ae9f717d8a9266c1df6.webp
public/portfolio/6b19348687098803c4ca-sm.webp
public/portfolio/6b19348687098803c4ca.webp
public/portfolio/6b5537e376e8b4da83d9-sm.webp
public/portfolio/6b5537e376e8b4da83d9.webp
public/portfolio/6b58b8002a5c68d9ab72-sm.webp
public/portfolio/6b58b8002a5c68d9ab72.webp
public/portfolio/6bea59c8d93217a378b9-sm.webp
public/portfolio/6bea59c8d93217a378b9.webp
public/portfolio/6c22de4b91fab469a645-sm.webp
public/portfolio/6c22de4b91fab469a645.webp
public/portfolio/6c680987a7830bba2e86-sm.webp
public/portfolio/6c680987a7830bba2e86.webp
public/portfolio/6d6642b10548fc7f66d3-sm.webp
public/portfolio/6d6642b10548fc7f66d3.webp
public/portfolio/6d8494ca3c31f8117985-sm.webp
public/portfolio/6d8494ca3c31f8117985.webp
public/portfolio/6d870520648314203a03-sm.webp
public/portfolio/6d870520648314203a03.webp
public/portfolio/6dc15a3b4b27a7e0de2b-sm.webp
public/portfolio/6dc15a3b4b27a7e0de2b.webp
public/portfolio/6df5d9dcadca7c027a2a-sm.webp
public/portfolio/6df5d9dcadca7c027a2a.webp
public/portfolio/6e30cfcf1dc6cbd28139-sm.webp
public/portfolio/6e30cfcf1dc6cbd28139.webp
public/portfolio/70b210f1e3b478fbff48-sm.webp
public/portfolio/70b210f1e3b478fbff48.webp
public/portfolio/70d947026dfa4bc370b4-sm.webp
public/portfolio/70d947026dfa4bc370b4.webp
public/portfolio/71357ad63efc93d13bd9-sm.webp
public/portfolio/71357ad63efc93d13bd9.webp
public/portfolio/713a504adb71a7fd98d7-sm.webp
public/portfolio/713a504adb71a7fd98d7.webp
public/portfolio/716ab5dca6393932b615-sm.webp
public/portfolio/716ab5dca6393932b615.webp
public/portfolio/73876152c4ea9ff84c9d-sm.webp
public/portfolio/73876152c4ea9ff84c9d.webp
public/portfolio/73a6bb9f580363ee79b6-sm.webp
public/portfolio/73a6bb9f580363ee79b6.webp
public/portfolio/73e5e488156c32d70c18-sm.webp
public/portfolio/73e5e488156c32d70c18.webp
public/portfolio/742d107e6175069e5c54-sm.webp
public/portfolio/742d107e6175069e5c54.webp
public/portfolio/74e06cc6e38de202e5ce-sm.webp
public/portfolio/74e06cc6e38de202e5ce.webp
public/portfolio/752c4ed9937bb213b070-sm.webp
public/portfolio/752c4ed9937bb213b070.webp
public/portfolio/75a4a167daaad97a3eb0-sm.webp
public/portfolio/75a4a167daaad97a3eb0.webp
public/portfolio/75bff478856c20f931ef-sm.webp
public/portfolio/75bff478856c20f931ef.webp
public/portfolio/76b98c42ed0c83d668ba-sm.webp
public/portfolio/76b98c42ed0c83d668ba.webp
public/portfolio/771a24146d0f96a9359d-sm.webp
public/portfolio/771a24146d0f96a9359d.webp
public/portfolio/77769f8026b8aa075555-sm.webp
public/portfolio/77769f8026b8aa075555.webp
public/portfolio/77a9db356caa322c3218-sm.webp
public/portfolio/77a9db356caa322c3218.webp
public/portfolio/77c3ca606a41480b7e20-sm.webp
public/portfolio/77c3ca606a41480b7e20.webp
public/portfolio/78570a0d019261e3538b-sm.webp
public/portfolio/78570a0d019261e3538b.webp
public/portfolio/78a6d7f58d8547bf202a-sm.webp
public/portfolio/78a6d7f58d8547bf202a.webp
public/portfolio/7a4305bda65dbbb2f172-sm.webp
public/portfolio/7a4305bda65dbbb2f172.webp
public/portfolio/7aaa590ebee6562b581f-sm.webp
public/portfolio/7aaa590ebee6562b581f.webp
public/portfolio/7afa5208223287e25dcb-sm.webp
public/portfolio/7afa5208223287e25dcb.webp
public/portfolio/7cd4db2a92323949353a-sm.webp
public/portfolio/7cd4db2a92323949353a.webp
public/portfolio/7d0c46213e7c210361d5-sm.webp
public/portfolio/7d0c46213e7c210361d5.webp
public/portfolio/7d26887c9982517c8d0b-sm.webp
public/portfolio/7d26887c9982517c8d0b.webp
public/portfolio/7ddb4212fc03f995f0c8-sm.webp
public/portfolio/7ddb4212fc03f995f0c8.webp
public/portfolio/7e45bf7ef69514eb5cdd-sm.webp
public/portfolio/7e45bf7ef69514eb5cdd.webp
public/portfolio/7ef1ee7b51af809bb153-sm.webp
public/portfolio/7ef1ee7b51af809bb153.webp
public/portfolio/7f39db4456d801df7821-sm.webp
public/portfolio/7f39db4456d801df7821.webp
public/portfolio/811b97c695b348e00819-sm.webp
public/portfolio/811b97c695b348e00819.webp
public/portfolio/819e4f785cf2eac82d22-sm.webp
public/portfolio/819e4f785cf2eac82d22.webp
public/portfolio/823335bfb412e2a7104c-sm.webp
public/portfolio/823335bfb412e2a7104c.webp
public/portfolio/8253ec13ce46c0648438-sm.webp
public/portfolio/8253ec13ce46c0648438.webp
public/portfolio/839dffc2ad015d1eb493-sm.webp
public/portfolio/839dffc2ad015d1eb493.webp
public/portfolio/83cb09e56e1ceac63026-sm.webp
public/portfolio/83cb09e56e1ceac63026.webp
public/portfolio/84938f8a8cdb485aaf31-sm.webp
public/portfolio/84938f8a8cdb485aaf31.webp
public/portfolio/84986d6a7d1e860b03b4-sm.webp
public/portfolio/84986d6a7d1e860b03b4.webp
public/portfolio/84baad19ec88861228fa-sm.webp
public/portfolio/84baad19ec88861228fa.webp
public/portfolio/8527b11a1521261e8c62-sm.webp
public/portfolio/8527b11a1521261e8c62.webp
public/portfolio/859c2911f3a2ed1aedf8-sm.webp
public/portfolio/859c2911f3a2ed1aedf8.webp
public/portfolio/85db73ca0b2a944fa352-sm.webp
public/portfolio/85db73ca0b2a944fa352.webp
public/portfolio/860788b080590b56c322-sm.webp
public/portfolio/860788b080590b56c322.webp
public/portfolio/86338c2bab777208e9c2-sm.webp
public/portfolio/86338c2bab777208e9c2.webp
public/portfolio/86722bf4be30f8a78241-sm.webp
public/portfolio/86722bf4be30f8a78241.webp
public/portfolio/86763f9685909536b309-sm.webp
public/portfolio/86763f9685909536b309.webp
public/portfolio/86a1f0f85cfaa4306f29-sm.webp
public/portfolio/86a1f0f85cfaa4306f29.webp
public/portfolio/86d3b19f7b91106fda00-sm.webp
public/portfolio/86d3b19f7b91106fda00.webp
public/portfolio/86f82d77b47385b11965-sm.webp
public/portfolio/86f82d77b47385b11965.webp
public/portfolio/86ff08a2f5a995f2e0ca-sm.webp
public/portfolio/86ff08a2f5a995f2e0ca.webp
public/portfolio/8748142c59ab62f90e52-sm.webp
public/portfolio/8748142c59ab62f90e52.webp
public/portfolio/874b804121e4e83fd162-sm.webp
public/portfolio/874b804121e4e83fd162.webp
public/portfolio/88232a1c8ab0b6f0b73d-sm.webp
public/portfolio/88232a1c8ab0b6f0b73d.webp
public/portfolio/889e670c09d9fb27065f-sm.webp
public/portfolio/889e670c09d9fb27065f.webp
public/portfolio/88beb1011b91b31e5b22-sm.webp
public/portfolio/88beb1011b91b31e5b22.webp
public/portfolio/88d51ecb4ea6d384defb-sm.webp
public/portfolio/88d51ecb4ea6d384defb.webp
public/portfolio/8950bbe085cf49d21613-sm.webp
public/portfolio/8950bbe085cf49d21613.webp
public/portfolio/8a01f69a4337cd1c9e22-sm.webp
public/portfolio/8a01f69a4337cd1c9e22.webp
public/portfolio/8a1ae257e64cc9a5f78a-sm.webp
public/portfolio/8a1ae257e64cc9a5f78a.webp
public/portfolio/8a4cc667ec936b8b25c7-sm.webp
public/portfolio/8a4cc667ec936b8b25c7.webp
public/portfolio/8ae0b8211f717b658c51-sm.webp
public/portfolio/8ae0b8211f717b658c51.webp
public/portfolio/8ba20401eee74bba7386-sm.webp
public/portfolio/8ba20401eee74bba7386.webp
public/portfolio/8bb575346691a1b64432-sm.webp
public/portfolio/8bb575346691a1b64432.webp
public/portfolio/8bb856abbf512faf54d7-sm.webp
public/portfolio/8bb856abbf512faf54d7.webp
public/portfolio/8c6eec4b13848d6b6558-sm.webp
public/portfolio/8c6eec4b13848d6b6558.webp
public/portfolio/8ce6100e824b79df4c52-sm.webp
public/portfolio/8ce6100e824b79df4c52.webp
public/portfolio/8d9801f7d740a16a9d9d-sm.webp
public/portfolio/8d9801f7d740a16a9d9d.webp
public/portfolio/8d9b606e6eea54cfbe22-sm.webp
public/portfolio/8d9b606e6eea54cfbe22.webp
public/portfolio/8dce2bc1f4433a7f479e-sm.webp
public/portfolio/8dce2bc1f4433a7f479e.webp
public/portfolio/8e056549c35c8181d421-sm.webp
public/portfolio/8e056549c35c8181d421.webp
public/portfolio/8e235c5267976a2785ba-sm.webp
public/portfolio/8e235c5267976a2785ba.webp
public/portfolio/8e3990ec075f9e49666c-sm.webp
public/portfolio/8e3990ec075f9e49666c.webp
public/portfolio/8e45ce525ac3532804c7-sm.webp
public/portfolio/8e45ce525ac3532804c7.webp
public/portfolio/8eea391f516fe3bcb506-sm.webp
public/portfolio/8eea391f516fe3bcb506.webp
public/portfolio/8f17b82018bf82fef143-sm.webp
public/portfolio/8f17b82018bf82fef143.webp
public/portfolio/8f18120ed5db3ce6def2-sm.webp
public/portfolio/8f18120ed5db3ce6def2.webp
public/portfolio/90443480adb55ab794bc-sm.webp
public/portfolio/90443480adb55ab794bc.webp
public/portfolio/906ac5372ddaeeca4620-sm.webp
public/portfolio/906ac5372ddaeeca4620.webp
public/portfolio/90a48353ec558b1fb194-sm.webp
public/portfolio/90a48353ec558b1fb194.webp
public/portfolio/912fa0bc7a16fd492301-sm.webp
public/portfolio/912fa0bc7a16fd492301.webp
public/portfolio/91374427ba64ee5604d6-sm.webp
public/portfolio/91374427ba64ee5604d6.webp
public/portfolio/91adad915bc05137d13d-sm.webp
public/portfolio/91adad915bc05137d13d.webp
public/portfolio/91f1ca739bab8a1bd846-sm.webp
public/portfolio/91f1ca739bab8a1bd846.webp
public/portfolio/92d12b5915021a510f82-sm.webp
public/portfolio/92d12b5915021a510f82.webp
public/portfolio/944bed415b25e4d35be0-sm.webp
public/portfolio/944bed415b25e4d35be0.webp
public/portfolio/948304a587c707ce4c14-sm.webp
public/portfolio/948304a587c707ce4c14.webp
public/portfolio/94d3f38df298e7da482a-sm.webp
public/portfolio/94d3f38df298e7da482a.webp
public/portfolio/952ae811d5195bbc914c-sm.webp
public/portfolio/952ae811d5195bbc914c.webp
public/portfolio/956a899dcf3cba3efbfe-sm.webp
public/portfolio/956a899dcf3cba3efbfe.webp
public/portfolio/956d43b7ff46e62a3999-sm.webp
public/portfolio/956d43b7ff46e62a3999.webp
public/portfolio/95fe4ef5bc1f323e50e7-sm.webp
public/portfolio/95fe4ef5bc1f323e50e7.webp
public/portfolio/9639e0199719dd7a815f-sm.webp
public/portfolio/9639e0199719dd7a815f.webp
public/portfolio/9655c22f548785611dea-sm.webp
public/portfolio/9655c22f548785611dea.webp
public/portfolio/96815c457f7ddd259857-sm.webp
public/portfolio/96815c457f7ddd259857.webp
public/portfolio/9688726ad74e45c42ab1-sm.webp
public/portfolio/9688726ad74e45c42ab1.webp
public/portfolio/9694c544c662c9f06bca-sm.webp
public/portfolio/9694c544c662c9f06bca.webp
public/portfolio/96ed9f12611ead2a585d-sm.webp
public/portfolio/96ed9f12611ead2a585d.webp
public/portfolio/9762f096677b95b44933-sm.webp
public/portfolio/9762f096677b95b44933.webp
public/portfolio/9816923d071e750bfbcc-sm.webp
public/portfolio/9816923d071e750bfbcc.webp
public/portfolio/9a9e8f07772545c81ad4-sm.webp
public/portfolio/9a9e8f07772545c81ad4.webp
public/portfolio/9b8e2b261b1e9f45b136-sm.webp
public/portfolio/9b8e2b261b1e9f45b136.webp
public/portfolio/9c7a35a1db2a53ac485c-sm.webp
public/portfolio/9c7a35a1db2a53ac485c.webp
public/portfolio/9cbf2267581cafeaf536-sm.webp
public/portfolio/9cbf2267581cafeaf536.webp
public/portfolio/9cee78516d19cbd31526-sm.webp
public/portfolio/9cee78516d19cbd31526.webp
public/portfolio/9d599e0df1fa0fdc917e-sm.webp
public/portfolio/9d599e0df1fa0fdc917e.webp
public/portfolio/9e49eecd71d2f1761132-sm.webp
public/portfolio/9e49eecd71d2f1761132.webp
public/portfolio/a01c6a0c70ab1d74ec57-sm.webp
public/portfolio/a01c6a0c70ab1d74ec57.webp
public/portfolio/a03abdbb8da247e39145-sm.webp
public/portfolio/a03abdbb8da247e39145.webp
public/portfolio/a1fd1e0c3eaabbf7b8d3-sm.webp
public/portfolio/a1fd1e0c3eaabbf7b8d3.webp
public/portfolio/a20a062961fc314c3c75-sm.webp
public/portfolio/a20a062961fc314c3c75.webp
public/portfolio/a2317c8551779ac40e82-sm.webp
public/portfolio/a2317c8551779ac40e82.webp
public/portfolio/a24aee34c2ae2b3e6579-sm.webp
public/portfolio/a24aee34c2ae2b3e6579.webp
public/portfolio/a26434682261890ed803-sm.webp
public/portfolio/a26434682261890ed803.webp
public/portfolio/a2f76491c7358ad983f7-sm.webp
public/portfolio/a2f76491c7358ad983f7.webp
public/portfolio/a2ff9abaaca2edaaf7c1-sm.webp
public/portfolio/a2ff9abaaca2edaaf7c1.webp
public/portfolio/a32219eba07091da2f84-sm.webp
public/portfolio/a32219eba07091da2f84.webp
public/portfolio/a360339028c5235e3f25-sm.webp
public/portfolio/a360339028c5235e3f25.webp
public/portfolio/a38bc831861bc6b09dae-sm.webp
public/portfolio/a38bc831861bc6b09dae.webp
public/portfolio/a3f00b0e4f20752e923b-sm.webp
public/portfolio/a3f00b0e4f20752e923b.webp
public/portfolio/a56da2c30ec75c44eacd-sm.webp
public/portfolio/a56da2c30ec75c44eacd.webp
public/portfolio/a5929ce90fd679b07079-sm.webp
public/portfolio/a5929ce90fd679b07079.webp
public/portfolio/a63edfe55c57d0fa29bc-sm.webp
public/portfolio/a63edfe55c57d0fa29bc.webp
public/portfolio/a67d61c3a83d8957ca3e-sm.webp
public/portfolio/a67d61c3a83d8957ca3e.webp
public/portfolio/a6db144705f02462caae-sm.webp
public/portfolio/a6db144705f02462caae.webp
public/portfolio/a760dc1207c66a20e76b-sm.webp
public/portfolio/a760dc1207c66a20e76b.webp
public/portfolio/a762657eb11ac0d712c2-sm.webp
public/portfolio/a762657eb11ac0d712c2.webp
public/portfolio/a84f864b569035cac0a7-sm.webp
public/portfolio/a84f864b569035cac0a7.webp
public/portfolio/a893bf2d858f20effe60-sm.webp
public/portfolio/a893bf2d858f20effe60.webp
public/portfolio/a9a40787279e1e7424cb-sm.webp
public/portfolio/a9a40787279e1e7424cb.webp
public/portfolio/a9ec39981d02d6862562-sm.webp
public/portfolio/a9ec39981d02d6862562.webp
public/portfolio/aa3e68e315af501ae99b-sm.webp
public/portfolio/aa3e68e315af501ae99b.webp
public/portfolio/aaccc7b3d8f654bd8221-sm.webp
public/portfolio/aaccc7b3d8f654bd8221.webp
public/portfolio/ab0ce63e0055e20a2660-sm.webp
public/portfolio/ab0ce63e0055e20a2660.webp
public/portfolio/ab531470c2e4c958ae92-sm.webp
public/portfolio/ab531470c2e4c958ae92.webp
public/portfolio/ab98193b7fa65e022081-sm.webp
public/portfolio/ab98193b7fa65e022081.webp
public/portfolio/ac01d792934d53f78429-sm.webp
public/portfolio/ac01d792934d53f78429.webp
public/portfolio/ac3c8b19c7f58247d2a3-sm.webp
public/portfolio/ac3c8b19c7f58247d2a3.webp
public/portfolio/ac8cd0855d737d29e3b3-sm.webp
public/portfolio/ac8cd0855d737d29e3b3.webp
public/portfolio/ace07e0d832e9dcfb9f3-sm.webp
public/portfolio/ace07e0d832e9dcfb9f3.webp
public/portfolio/ad6b76e7dc69df809f75-sm.webp
public/portfolio/ad6b76e7dc69df809f75.webp
public/portfolio/adc94df2be9d9084a869-sm.webp
public/portfolio/adc94df2be9d9084a869.webp
public/portfolio/ae1e1b47c726d846dcda-sm.webp
public/portfolio/ae1e1b47c726d846dcda.webp
public/portfolio/ae75b80659eb1b4f6d92-sm.webp
public/portfolio/ae75b80659eb1b4f6d92.webp
public/portfolio/ae7988f0a0780c72e926-sm.webp
public/portfolio/ae7988f0a0780c72e926.webp
public/portfolio/afbe3b2b34d8122ee67a-sm.webp
public/portfolio/afbe3b2b34d8122ee67a.webp
public/portfolio/b0206e75104000c35312-sm.webp
public/portfolio/b0206e75104000c35312.webp
public/portfolio/b0478788fbc537f36f1f-sm.webp
public/portfolio/b0478788fbc537f36f1f.webp
public/portfolio/b05b2d029d4bd9bc5748-sm.webp
public/portfolio/b05b2d029d4bd9bc5748.webp
public/portfolio/b157d9be87620e925576-sm.webp
public/portfolio/b157d9be87620e925576.webp
public/portfolio/b21b0f9bd28b3ad6d5af-sm.webp
public/portfolio/b21b0f9bd28b3ad6d5af.webp
public/portfolio/b2a1a7d823c7461df126-sm.webp
public/portfolio/b2a1a7d823c7461df126.webp
public/portfolio/b2b4ea3a95b462c89931-sm.webp
public/portfolio/b2b4ea3a95b462c89931.webp
public/portfolio/b2cd55d38623b268005b-sm.webp
public/portfolio/b2cd55d38623b268005b.webp
public/portfolio/b405ba2aa4bdc08992b9-sm.webp
public/portfolio/b405ba2aa4bdc08992b9.webp
public/portfolio/b48f92a896acdf9e5897-sm.webp
public/portfolio/b48f92a896acdf9e5897.webp
public/portfolio/b4d2b00026056308abca-sm.webp
public/portfolio/b4d2b00026056308abca.webp
public/portfolio/b535fa8a2418178749f1-sm.webp
public/portfolio/b535fa8a2418178749f1.webp
public/portfolio/b6031cd8f80581b62ece-sm.webp
public/portfolio/b6031cd8f80581b62ece.webp
public/portfolio/b6399ad54f0c9a4748c9-sm.webp
public/portfolio/b6399ad54f0c9a4748c9.webp
public/portfolio/b737cc9044f7857db454-sm.webp
public/portfolio/b737cc9044f7857db454.webp
public/portfolio/b76a5375d6ebfb1cd45d-sm.webp
public/portfolio/b76a5375d6ebfb1cd45d.webp
public/portfolio/b77733d7ed2a753088a0-sm.webp
public/portfolio/b77733d7ed2a753088a0.webp
public/portfolio/b78059b07109abc22604-sm.webp
public/portfolio/b78059b07109abc22604.webp
public/portfolio/b79497e8faafbd3509a1-sm.webp
public/portfolio/b79497e8faafbd3509a1.webp
public/portfolio/b7f3ec685419115b7818-sm.webp
public/portfolio/b7f3ec685419115b7818.webp
public/portfolio/b97f65a2c22f8034e523-sm.webp
public/portfolio/b97f65a2c22f8034e523.webp
public/portfolio/b9a448c9ee42b9038509-sm.webp
public/portfolio/b9a448c9ee42b9038509.webp
public/portfolio/b9cf365ec1df97c41463-sm.webp
public/portfolio/b9cf365ec1df97c41463.webp
public/portfolio/baa2a20c707caad8b4e9-sm.webp
public/portfolio/baa2a20c707caad8b4e9.webp
public/portfolio/bb431d4d50ea05c88243-sm.webp
public/portfolio/bb431d4d50ea05c88243.webp
public/portfolio/bc2500cb569c46eb2f7c-sm.webp
public/portfolio/bc2500cb569c46eb2f7c.webp
public/portfolio/bc2b6e2513495e465f30-sm.webp
public/portfolio/bc2b6e2513495e465f30.webp
public/portfolio/bcd3621c101e9950bc32-sm.webp
public/portfolio/bcd3621c101e9950bc32.webp
public/portfolio/bcd5f7b0218c7513f7d4-sm.webp
public/portfolio/bcd5f7b0218c7513f7d4.webp
public/portfolio/bd33e570e16d3c197376-sm.webp
public/portfolio/bd33e570e16d3c197376.webp
public/portfolio/bd52675f76d046212683-sm.webp
public/portfolio/bd52675f76d046212683.webp
public/portfolio/bd69149da5af711076b0-sm.webp
public/portfolio/bd69149da5af711076b0.webp
public/portfolio/bd88f3dceda7c4a6a242-sm.webp
public/portfolio/bd88f3dceda7c4a6a242.webp
public/portfolio/bd9528cde86acfa0b9fa-sm.webp
public/portfolio/bd9528cde86acfa0b9fa.webp
public/portfolio/bebdeed0de86538c7aeb-sm.webp
public/portfolio/bebdeed0de86538c7aeb.webp
public/portfolio/bf9080907f1dd7a7dfaf-sm.webp
public/portfolio/bf9080907f1dd7a7dfaf.webp
public/portfolio/bfa4603772e7e0ee6c86-sm.webp
public/portfolio/bfa4603772e7e0ee6c86.webp
public/portfolio/bff5e973d0e4570429fc-sm.webp
public/portfolio/bff5e973d0e4570429fc.webp
public/portfolio/c00b7000ce86c8592e94-sm.webp
public/portfolio/c00b7000ce86c8592e94.webp
public/portfolio/c05355b6ac1629ec5040-sm.webp
public/portfolio/c05355b6ac1629ec5040.webp
public/portfolio/c0c1847ba46bc9ba12ce-sm.webp
public/portfolio/c0c1847ba46bc9ba12ce.webp
public/portfolio/c141eb4d3231a05b2dde-sm.webp
public/portfolio/c141eb4d3231a05b2dde.webp
public/portfolio/c331de5e5ebe3309c30e-sm.webp
public/portfolio/c331de5e5ebe3309c30e.webp
public/portfolio/c38c9a734dca4715f211-sm.webp
public/portfolio/c38c9a734dca4715f211.webp
public/portfolio/c4cfb48ab374765b57f9-sm.webp
public/portfolio/c4cfb48ab374765b57f9.webp
public/portfolio/c5668b3b58e00fede6ed-sm.webp
public/portfolio/c5668b3b58e00fede6ed.webp
public/portfolio/c5bec4555af58e546c30-sm.webp
public/portfolio/c5bec4555af58e546c30.webp
public/portfolio/c5d0365e0ef772ef7b3b-sm.webp
public/portfolio/c5d0365e0ef772ef7b3b.webp
public/portfolio/c6fdcb0f67c3d2eb3769-sm.webp
public/portfolio/c6fdcb0f67c3d2eb3769.webp
public/portfolio/c861226b2d3a087952ae-sm.webp
public/portfolio/c861226b2d3a087952ae.webp
public/portfolio/c8974ea3d3d799a69260-sm.webp
public/portfolio/c8974ea3d3d799a69260.webp
public/portfolio/c9031b5206d4c52c6d30-sm.webp
public/portfolio/c9031b5206d4c52c6d30.webp
public/portfolio/c92ff56d22716558cbe5-sm.webp
public/portfolio/c92ff56d22716558cbe5.webp
public/portfolio/ca009c60072e3e7f1b01-sm.webp
public/portfolio/ca009c60072e3e7f1b01.webp
public/portfolio/ca6d1a76c2d91cc33173-sm.webp
public/portfolio/ca6d1a76c2d91cc33173.webp
public/portfolio/cae21c5cc131edc5f251-sm.webp
public/portfolio/cae21c5cc131edc5f251.webp
public/portfolio/cb469bf74cfec37a0cbd-sm.webp
public/portfolio/cb469bf74cfec37a0cbd.webp
public/portfolio/cc1cdee45d5d8b0e8e42-sm.webp
public/portfolio/cc1cdee45d5d8b0e8e42.webp
public/portfolio/cca6b3250e36828d1267-sm.webp
public/portfolio/cca6b3250e36828d1267.webp
public/portfolio/cccb8791470e7153ecb5-sm.webp
public/portfolio/cccb8791470e7153ecb5.webp
public/portfolio/cdb6cbff15056b636f46-sm.webp
public/portfolio/cdb6cbff15056b636f46.webp
public/portfolio/cde1edd97e92ed5b3b9d-sm.webp
public/portfolio/cde1edd97e92ed5b3b9d.webp
public/portfolio/ce0345ad18c45cf18c88-sm.webp
public/portfolio/ce0345ad18c45cf18c88.webp
public/portfolio/ce1bf63a40528c3d3f46-sm.webp
public/portfolio/ce1bf63a40528c3d3f46.webp
public/portfolio/ce36108e3bc450849dd6-sm.webp
public/portfolio/ce36108e3bc450849dd6.webp
public/portfolio/ce5a5706f09fbc404d07-sm.webp
public/portfolio/ce5a5706f09fbc404d07.webp
public/portfolio/ce65df1cdf90e3654fe6-sm.webp
public/portfolio/ce65df1cdf90e3654fe6.webp
public/portfolio/ce6b1effa2860c9713d9-sm.webp
public/portfolio/ce6b1effa2860c9713d9.webp
public/portfolio/cec6ef13dd74222fab30-sm.webp
public/portfolio/cec6ef13dd74222fab30.webp
public/portfolio/cf63614aa1f9342983a9-sm.webp
public/portfolio/cf63614aa1f9342983a9.webp
public/portfolio/cfc929bd348ad2e64b29-sm.webp
public/portfolio/cfc929bd348ad2e64b29.webp
public/portfolio/cffd5c21715ad624e3ac-sm.webp
public/portfolio/cffd5c21715ad624e3ac.webp
public/portfolio/d05ff5f5c3c184ed4449-sm.webp
public/portfolio/d05ff5f5c3c184ed4449.webp
public/portfolio/d149f990225b00aa94b8-sm.webp
public/portfolio/d149f990225b00aa94b8.webp
public/portfolio/d17333d433c671853207-sm.webp
public/portfolio/d17333d433c671853207.webp
public/portfolio/d19505eb66110bd10e93-sm.webp
public/portfolio/d19505eb66110bd10e93.webp
public/portfolio/d1c8bf1bc3529cfa9db6-sm.webp
public/portfolio/d1c8bf1bc3529cfa9db6.webp
public/portfolio/d2079059f50f6d9178dd-sm.webp
public/portfolio/d2079059f50f6d9178dd.webp
public/portfolio/d3776cb8575cf8b7f3ca-sm.webp
public/portfolio/d3776cb8575cf8b7f3ca.webp
public/portfolio/d412400a8d13fa7fe245-sm.webp
public/portfolio/d412400a8d13fa7fe245.webp
public/portfolio/d45fb496c47bd98606a4-sm.webp
public/portfolio/d45fb496c47bd98606a4.webp
public/portfolio/d4d0b5efcf94872a93be-sm.webp
public/portfolio/d4d0b5efcf94872a93be.webp
public/portfolio/d51410d4ff25f840684e-sm.webp
public/portfolio/d51410d4ff25f840684e.webp
public/portfolio/d528832af1826983806d-sm.webp
public/portfolio/d528832af1826983806d.webp
public/portfolio/d5888aec554dfdd50e9d-sm.webp
public/portfolio/d5888aec554dfdd50e9d.webp
public/portfolio/d5be63ff2f3588074842-sm.webp
public/portfolio/d5be63ff2f3588074842.webp
public/portfolio/d5cd5ba5af91c656142f-sm.webp
public/portfolio/d5cd5ba5af91c656142f.webp
public/portfolio/d5ce5faacf6299e87b5f-sm.webp
public/portfolio/d5ce5faacf6299e87b5f.webp
public/portfolio/d61072cddd6f3014b017-sm.webp
public/portfolio/d61072cddd6f3014b017.webp
public/portfolio/d6a7c064fe6ade4ea686-sm.webp
public/portfolio/d6a7c064fe6ade4ea686.webp
public/portfolio/d7ce51fb05a2c6fb5c75-sm.webp
public/portfolio/d7ce51fb05a2c6fb5c75.webp
public/portfolio/d81ee68d441460de8d01-sm.webp
public/portfolio/d81ee68d441460de8d01.webp
public/portfolio/d83209c6cb6335b7f6e6-sm.webp
public/portfolio/d83209c6cb6335b7f6e6.webp
public/portfolio/d832c439aead4fe65fd4-sm.webp
public/portfolio/d832c439aead4fe65fd4.webp
public/portfolio/d8e6feaafe8065a74bc7-sm.webp
public/portfolio/d8e6feaafe8065a74bc7.webp
public/portfolio/d987244988b11932d5bd-sm.webp
public/portfolio/d987244988b11932d5bd.webp
public/portfolio/da2a48d8718528b46b03-sm.webp
public/portfolio/da2a48d8718528b46b03.webp
public/portfolio/da93ffdd1b47109539f1-sm.webp
public/portfolio/da93ffdd1b47109539f1.webp
public/portfolio/daaa43b97bbe6cb6d764-sm.webp
public/portfolio/daaa43b97bbe6cb6d764.webp
public/portfolio/daca893734f789bd1ef5-sm.webp
public/portfolio/daca893734f789bd1ef5.webp
public/portfolio/db4a8fef401ef4e37be6-sm.webp
public/portfolio/db4a8fef401ef4e37be6.webp
public/portfolio/db94edce5cfc7bc6a7ba-sm.webp
public/portfolio/db94edce5cfc7bc6a7ba.webp
public/portfolio/dc4ece7515ca8c41dee0-sm.webp
public/portfolio/dc4ece7515ca8c41dee0.webp
public/portfolio/dca40bda820b91746e84-sm.webp
public/portfolio/dca40bda820b91746e84.webp
public/portfolio/dcaa6a309e7480d72f46-sm.webp
public/portfolio/dcaa6a309e7480d72f46.webp
public/portfolio/dd3e082b1fbf77a4963c-sm.webp
public/portfolio/dd3e082b1fbf77a4963c.webp
public/portfolio/dd9574625c4c4e1faf22-sm.webp
public/portfolio/dd9574625c4c4e1faf22.webp
public/portfolio/ddbb93790bf52ff97d98-sm.webp
public/portfolio/ddbb93790bf52ff97d98.webp
public/portfolio/de05ac915fb03f4fe7a9-sm.webp
public/portfolio/de05ac915fb03f4fe7a9.webp
public/portfolio/de0cad2fd8db2cc8fe5c-sm.webp
public/portfolio/de0cad2fd8db2cc8fe5c.webp
public/portfolio/de36715e5d5d4fbf1d48-sm.webp
public/portfolio/de36715e5d5d4fbf1d48.webp
public/portfolio/e0234e964221dd9f0483-sm.webp
public/portfolio/e0234e964221dd9f0483.webp
public/portfolio/e287786c32f3ad6f2876-sm.webp
public/portfolio/e287786c32f3ad6f2876.webp
public/portfolio/e3246acc2fb80dffc246-sm.webp
public/portfolio/e3246acc2fb80dffc246.webp
public/portfolio/e371261edab112e8704d-sm.webp
public/portfolio/e371261edab112e8704d.webp
public/portfolio/e48e5a9b1ab5935f91dc-sm.webp
public/portfolio/e48e5a9b1ab5935f91dc.webp
public/portfolio/e491259974a05ecfdcd3-sm.webp
public/portfolio/e491259974a05ecfdcd3.webp
public/portfolio/e496992748770d004de9-sm.webp
public/portfolio/e496992748770d004de9.webp
public/portfolio/e49b9795e730690e4dfc-sm.webp
public/portfolio/e49b9795e730690e4dfc.webp
public/portfolio/e4a171effe2bd2ef15cf-sm.webp
public/portfolio/e4a171effe2bd2ef15cf.webp
public/portfolio/e5785e7eeec98f817cdf-sm.webp
public/portfolio/e5785e7eeec98f817cdf.webp
public/portfolio/e5c1dc7d3640a6490e17-sm.webp
public/portfolio/e5c1dc7d3640a6490e17.webp
public/portfolio/e6c8d7d1f49454930b2d-sm.webp
public/portfolio/e6c8d7d1f49454930b2d.webp
public/portfolio/e70f74fab2b9c7b7b3e9-sm.webp
public/portfolio/e70f74fab2b9c7b7b3e9.webp
public/portfolio/e8f0e307b79860a2004a-sm.webp
public/portfolio/e8f0e307b79860a2004a.webp
public/portfolio/e9146f1adb3c02fd0f92-sm.webp
public/portfolio/e9146f1adb3c02fd0f92.webp
public/portfolio/e9a57a3bf851e79f04b0-sm.webp
public/portfolio/e9a57a3bf851e79f04b0.webp
public/portfolio/e9de2acf0979254e1c4f-sm.webp
public/portfolio/e9de2acf0979254e1c4f.webp
public/portfolio/ea21da730eb3ab0e1ef1-sm.webp
public/portfolio/ea21da730eb3ab0e1ef1.webp
public/portfolio/ea6e58274a88db5ef343-sm.webp
public/portfolio/ea6e58274a88db5ef343.webp
public/portfolio/ea89ac633adf6d4bf9a4-sm.webp
public/portfolio/ea89ac633adf6d4bf9a4.webp
public/portfolio/eab56186972ea7f48ada-sm.webp
public/portfolio/eab56186972ea7f48ada.webp
public/portfolio/eab973c1f38bd02b4baf-sm.webp
public/portfolio/eab973c1f38bd02b4baf.webp
public/portfolio/eaed1875481beea19424-sm.webp
public/portfolio/eaed1875481beea19424.webp
public/portfolio/eafdb6d517b7ef7027b7-sm.webp
public/portfolio/eafdb6d517b7ef7027b7.webp
public/portfolio/ecae374ae78074b66207-sm.webp
public/portfolio/ecae374ae78074b66207.webp
public/portfolio/ed052ae9c51250f48308-sm.webp
public/portfolio/ed052ae9c51250f48308.webp
public/portfolio/ee453ca32d7344528069-sm.webp
public/portfolio/ee453ca32d7344528069.webp
public/portfolio/eebf1e9f269bd963181d-sm.webp
public/portfolio/eebf1e9f269bd963181d.webp
public/portfolio/ef97b5e01d855de89e9a-sm.webp
public/portfolio/ef97b5e01d855de89e9a.webp
public/portfolio/f026b5532f450bbe5f30-sm.webp
public/portfolio/f026b5532f450bbe5f30.webp
public/portfolio/f058a4d4475b0795da1e-sm.webp
public/portfolio/f058a4d4475b0795da1e.webp
public/portfolio/f05c1eb9065f0561476e-sm.webp
public/portfolio/f05c1eb9065f0561476e.webp
public/portfolio/f15b7574f88e17a50058-sm.webp
public/portfolio/f15b7574f88e17a50058.webp
public/portfolio/f19f3b4dd85329f36b6d-sm.webp
public/portfolio/f19f3b4dd85329f36b6d.webp
public/portfolio/f1acb1f48affc581ce50-sm.webp
public/portfolio/f1acb1f48affc581ce50.webp
public/portfolio/f1e17ac2cecfb767271e-sm.webp
public/portfolio/f1e17ac2cecfb767271e.webp
public/portfolio/f2130dd24402d49a99dd-sm.webp
public/portfolio/f2130dd24402d49a99dd.webp
public/portfolio/f27f222c96ab2d38e394-sm.webp
public/portfolio/f27f222c96ab2d38e394.webp
public/portfolio/f2eefdd0ee1d7926ecc6-sm.webp
public/portfolio/f2eefdd0ee1d7926ecc6.webp
public/portfolio/f3072dfc274a0a5eca15-sm.webp
public/portfolio/f3072dfc274a0a5eca15.webp
public/portfolio/f3a7dcaa6546dfd672e2-sm.webp
public/portfolio/f3a7dcaa6546dfd672e2.webp
public/portfolio/f3d944b32c370a85c9e0-sm.webp
public/portfolio/f3d944b32c370a85c9e0.webp
public/portfolio/f3dd5aed5db6f8d07377-sm.webp
public/portfolio/f3dd5aed5db6f8d07377.webp
public/portfolio/f43ec59b4e49282f5296-sm.webp
public/portfolio/f43ec59b4e49282f5296.webp
public/portfolio/f47157773d926f77f743-sm.webp
public/portfolio/f47157773d926f77f743.webp
public/portfolio/f4b605792e6d68734560-sm.webp
public/portfolio/f4b605792e6d68734560.webp
public/portfolio/f58eea80d65ab6093db5-sm.webp
public/portfolio/f58eea80d65ab6093db5.webp
public/portfolio/f60d9afdbfde9162afe3-sm.webp
public/portfolio/f60d9afdbfde9162afe3.webp
public/portfolio/f69a8462df41570f320a-sm.webp
public/portfolio/f69a8462df41570f320a.webp
public/portfolio/f6e1fda152aa3481a6fc-sm.webp
public/portfolio/f6e1fda152aa3481a6fc.webp
public/portfolio/f6ec1d5b077e0be9b64c-sm.webp
public/portfolio/f6ec1d5b077e0be9b64c.webp
public/portfolio/f70462b34fed61a6a7db-sm.webp
public/portfolio/f70462b34fed61a6a7db.webp
public/portfolio/f7570aee900bc4c4d865-sm.webp
public/portfolio/f7570aee900bc4c4d865.webp
public/portfolio/f7986f042513047243df-sm.webp
public/portfolio/f7986f042513047243df.webp
public/portfolio/f7f35e9bc739429857aa-sm.webp
public/portfolio/f7f35e9bc739429857aa.webp
public/portfolio/f80aedadcdf5f746c8a6-sm.webp
public/portfolio/f80aedadcdf5f746c8a6.webp
public/portfolio/f8e1774857d299df8221-sm.webp
public/portfolio/f8e1774857d299df8221.webp
public/portfolio/f91002809aac5c89d4a6-sm.webp
public/portfolio/f91002809aac5c89d4a6.webp
public/portfolio/f95e62e1de0bb4730d9e-sm.webp
public/portfolio/f95e62e1de0bb4730d9e.webp
public/portfolio/f960e5ea7ed5a04d579c-sm.webp
public/portfolio/f960e5ea7ed5a04d579c.webp
public/portfolio/fa0216625312213425b7-sm.webp
public/portfolio/fa0216625312213425b7.webp
public/portfolio/faba64d0596db23eadc9-sm.webp
public/portfolio/faba64d0596db23eadc9.webp
public/portfolio/fb57794ac483e6641db0-sm.webp
public/portfolio/fb57794ac483e6641db0.webp
public/portfolio/fb82d7b678e576cc2275-sm.webp
public/portfolio/fb82d7b678e576cc2275.webp
public/portfolio/fbd5d29538e7b459aaa6-sm.webp
public/portfolio/fbd5d29538e7b459aaa6.webp
public/portfolio/fc3b13cfca3be76334fb-sm.webp
public/portfolio/fc3b13cfca3be76334fb.webp
public/portfolio/fc9c00b643f7b1c99eee-sm.webp
public/portfolio/fc9c00b643f7b1c99eee.webp
public/portfolio/fcb5057bda7d56fbc3df-sm.webp
public/portfolio/fcb5057bda7d56fbc3df.webp
public/portfolio/fcc9dad4385b90c7fae8-sm.webp
public/portfolio/fcc9dad4385b90c7fae8.webp
public/portfolio/fcd7c999985474a2f293-sm.webp
public/portfolio/fcd7c999985474a2f293.webp
public/portfolio/fd126284f693158f0387-sm.webp
public/portfolio/fd126284f693158f0387.webp
public/portfolio/fd2b1a1aab9f3391e828-sm.webp
public/portfolio/fd2b1a1aab9f3391e828.webp
public/portfolio/fe54177e909c493949db-sm.webp
public/portfolio/fe54177e909c493949db.webp
public/portfolio/fed8ed1441c9211dcdd2-sm.webp
public/portfolio/fed8ed1441c9211dcdd2.webp
public/portfolio/ff8647c2173556bbd777-sm.webp
public/portfolio/ff8647c2173556bbd777.webp
public/portfolio/ffa6242e92f1a65f43ae-sm.webp
public/portfolio/ffa6242e92f1a65f43ae.webp
```
</details>

2026-12-21 Dell G15 Linux release verification for main 9bd72478b73d2e35d75c1d76ccf9ca2743034f96. GitHub reports success under axisherophone-8572 for axis-design-studio CjxSLM9oYaDejhUbW2j9rpubi2NY and site-cloudflare 7ouJRQWHXoS919G1kJiEwyx2WMw3. During rollout a request still returned the earlier 11 entries. After rollout www.axisdesigns-studio.com served 94 unique sitemap URLs, 94 titles, 6 categories, 15 projects, 66 room pages and all 616 distinct imported images in XML. The production crawl checked HTTP 200, canonical, H1 and parsed JSON-LD. Missing paths returned 404. The live browser verified residential to Dar Al Naht to games, photo load, next and close. The editor is withheld as requested. This local follow-up changes only docs/WORK_LOG.md.

### 2026-12-21 — Dell G15 Linux — Move ready portfolio photos and home media to R2

Project tiles, gallery previews, full images, structured data, service preview and image sitemap now link directly to media.axisdesigns-studio.com. The homepage hints the media connection early. Legacy optimized video, poster and consultation mappings resolve to matching R2 objects. Previous hashed local URLs redirect permanently to their matching keys. Product and project CMS records, upload authentication, the admin editor and playback preferences remain unchanged. Existing local site icons and interface assets stay with the app.

Uploaded 616 gallery photos, 616 thumbnails and nine previously bundled media variants using create-only writes. Checked the bytes on the public hostname, including 206 partial video reads. A cached 404 for the desktop hero expired before verification. Originals in Drive remain unchanged. The earlier release and a private copy retain the former files. TypeScript, targeted lint, 14 tests and the production build passed. Local checks cover sitemap, page image sources and legacy redirects. Physical Saudi devices and billing are unverified. Production release pending at commit time.

<details><summary>Changed paths including all migrated files</summary>

```text
docs/WORK_LOG.md
next.config.ts
public/media/consultation-after.7cd21093cd19.webp
public/media/consultation-before.8833e4db6a52.webp
public/media/hero-desktop-poster.eae8be3b747f.jpg
public/media/hero-desktop.d07eb67aba07.mp4
public/media/hero-mobile-poster.4df0c9a50411.jpg
public/media/hero-mobile.36b0bebe3a19.mp4
public/media/offer-desktop-poster.8f6ca32deecc.jpg
public/media/offer-mobile-poster.54c667c12cc2.jpg
public/media/offer.6428aff09051.mp4
public/portfolio/0054a916f19eed33c94b-sm.webp
public/portfolio/0054a916f19eed33c94b.webp
public/portfolio/0059d067790d55cb68e9-sm.webp
public/portfolio/0059d067790d55cb68e9.webp
public/portfolio/00aea56f053ce1f55919-sm.webp
public/portfolio/00aea56f053ce1f55919.webp
public/portfolio/00d87e23021d8d66bc3d-sm.webp
public/portfolio/00d87e23021d8d66bc3d.webp
public/portfolio/00eb74bd99cb522c3c49-sm.webp
public/portfolio/00eb74bd99cb522c3c49.webp
public/portfolio/0169e93828c7ce79bbc3-sm.webp
public/portfolio/0169e93828c7ce79bbc3.webp
public/portfolio/01b3b5012a9a25929b71-sm.webp
public/portfolio/01b3b5012a9a25929b71.webp
public/portfolio/01d3412b90f46cf9a2ad-sm.webp
public/portfolio/01d3412b90f46cf9a2ad.webp
public/portfolio/0245200a2d3381f1e918-sm.webp
public/portfolio/0245200a2d3381f1e918.webp
public/portfolio/026983afe2f5e0bdf1a6-sm.webp
public/portfolio/026983afe2f5e0bdf1a6.webp
public/portfolio/02f2d6e4eeab31eb4812-sm.webp
public/portfolio/02f2d6e4eeab31eb4812.webp
public/portfolio/030d941ee228df25116c-sm.webp
public/portfolio/030d941ee228df25116c.webp
public/portfolio/0323b972cff27e55919b-sm.webp
public/portfolio/0323b972cff27e55919b.webp
public/portfolio/033c46c55ea943f072b5-sm.webp
public/portfolio/033c46c55ea943f072b5.webp
public/portfolio/038395cebe983df1f67d-sm.webp
public/portfolio/038395cebe983df1f67d.webp
public/portfolio/041a91601234130a9edb-sm.webp
public/portfolio/041a91601234130a9edb.webp
public/portfolio/048c528800da56685e5d-sm.webp
public/portfolio/048c528800da56685e5d.webp
public/portfolio/05788dace75e65e64fd1-sm.webp
public/portfolio/05788dace75e65e64fd1.webp
public/portfolio/05818be3bcf8263dfa71-sm.webp
public/portfolio/05818be3bcf8263dfa71.webp
public/portfolio/061fdbcbc8dee859adb8-sm.webp
public/portfolio/061fdbcbc8dee859adb8.webp
public/portfolio/0664a462e44cd8c0eb50-sm.webp
public/portfolio/0664a462e44cd8c0eb50.webp
public/portfolio/06929967a58e5a6ed7b8-sm.webp
public/portfolio/06929967a58e5a6ed7b8.webp
public/portfolio/077a4b7ed7c10b794d36-sm.webp
public/portfolio/077a4b7ed7c10b794d36.webp
public/portfolio/08339e90908ac2f159cb-sm.webp
public/portfolio/08339e90908ac2f159cb.webp
public/portfolio/08d16d6d8d464323f95a-sm.webp
public/portfolio/08d16d6d8d464323f95a.webp
public/portfolio/08f36cac956e66598441-sm.webp
public/portfolio/08f36cac956e66598441.webp
public/portfolio/08fd26ad8a0c6585eda2-sm.webp
public/portfolio/08fd26ad8a0c6585eda2.webp
public/portfolio/0943b415ba63510e992e-sm.webp
public/portfolio/0943b415ba63510e992e.webp
public/portfolio/0a03fdc7085397a7e62f-sm.webp
public/portfolio/0a03fdc7085397a7e62f.webp
public/portfolio/0ac79ae9ff92b9d94fbf-sm.webp
public/portfolio/0ac79ae9ff92b9d94fbf.webp
public/portfolio/0ad1868f36eb550f3f4b-sm.webp
public/portfolio/0ad1868f36eb550f3f4b.webp
public/portfolio/0c8d9876a020bda66097-sm.webp
public/portfolio/0c8d9876a020bda66097.webp
public/portfolio/0caa079870cfa180c754-sm.webp
public/portfolio/0caa079870cfa180c754.webp
public/portfolio/0cc7d684a4f6b273e9bd-sm.webp
public/portfolio/0cc7d684a4f6b273e9bd.webp
public/portfolio/0cdbfc342fbfe3d33daa-sm.webp
public/portfolio/0cdbfc342fbfe3d33daa.webp
public/portfolio/0cf6ef1c5a56a854871f-sm.webp
public/portfolio/0cf6ef1c5a56a854871f.webp
public/portfolio/0d008774f80820c653df-sm.webp
public/portfolio/0d008774f80820c653df.webp
public/portfolio/0d08b59ca054839f3e9e-sm.webp
public/portfolio/0d08b59ca054839f3e9e.webp
public/portfolio/0d638b587d9d66a74dab-sm.webp
public/portfolio/0d638b587d9d66a74dab.webp
public/portfolio/0d922b6139c15cc7dbfa-sm.webp
public/portfolio/0d922b6139c15cc7dbfa.webp
public/portfolio/0da4e73ecef99761717f-sm.webp
public/portfolio/0da4e73ecef99761717f.webp
public/portfolio/0dd758a6e5b5f6330547-sm.webp
public/portfolio/0dd758a6e5b5f6330547.webp
public/portfolio/0e392f1cd5553aff15c1-sm.webp
public/portfolio/0e392f1cd5553aff15c1.webp
public/portfolio/0e6586e84aa5b06465ae-sm.webp
public/portfolio/0e6586e84aa5b06465ae.webp
public/portfolio/0e6f4fec185103a96563-sm.webp
public/portfolio/0e6f4fec185103a96563.webp
public/portfolio/0e7edce3a350b1fefa85-sm.webp
public/portfolio/0e7edce3a350b1fefa85.webp
public/portfolio/0f239829d3a9ab0f55f7-sm.webp
public/portfolio/0f239829d3a9ab0f55f7.webp
public/portfolio/1055f7638b2dae12123b-sm.webp
public/portfolio/1055f7638b2dae12123b.webp
public/portfolio/11ab1cef1fd49045c2eb-sm.webp
public/portfolio/11ab1cef1fd49045c2eb.webp
public/portfolio/124ef7f0e53061d6a346-sm.webp
public/portfolio/124ef7f0e53061d6a346.webp
public/portfolio/124f1087c4447bfa2188-sm.webp
public/portfolio/124f1087c4447bfa2188.webp
public/portfolio/1256ee367de76fdc898e-sm.webp
public/portfolio/1256ee367de76fdc898e.webp
public/portfolio/12cd70a00feba663d71e-sm.webp
public/portfolio/12cd70a00feba663d71e.webp
public/portfolio/13053b8b076e3dfa2eba-sm.webp
public/portfolio/13053b8b076e3dfa2eba.webp
public/portfolio/1311b52253069456872f-sm.webp
public/portfolio/1311b52253069456872f.webp
public/portfolio/135907d1528e323ef9e7-sm.webp
public/portfolio/135907d1528e323ef9e7.webp
public/portfolio/139854b49071717aec4a-sm.webp
public/portfolio/139854b49071717aec4a.webp
public/portfolio/13adeaac7ba3ce16d7d9-sm.webp
public/portfolio/13adeaac7ba3ce16d7d9.webp
public/portfolio/14555c7c91e5bfa1cde3-sm.webp
public/portfolio/14555c7c91e5bfa1cde3.webp
public/portfolio/162cf48c3f1a2c23df7c-sm.webp
public/portfolio/162cf48c3f1a2c23df7c.webp
public/portfolio/1842ab0649d382454eef-sm.webp
public/portfolio/1842ab0649d382454eef.webp
public/portfolio/18886084c4ae67106078-sm.webp
public/portfolio/18886084c4ae67106078.webp
public/portfolio/191b7edb297f795a9732-sm.webp
public/portfolio/191b7edb297f795a9732.webp
public/portfolio/1928e04f3e6f05bb8f36-sm.webp
public/portfolio/1928e04f3e6f05bb8f36.webp
public/portfolio/198c8bbd74bfcf8fbcfd-sm.webp
public/portfolio/198c8bbd74bfcf8fbcfd.webp
public/portfolio/19b4b836be3e4b179b8c-sm.webp
public/portfolio/19b4b836be3e4b179b8c.webp
public/portfolio/1a55c22e230dd98a1a6c-sm.webp
public/portfolio/1a55c22e230dd98a1a6c.webp
public/portfolio/1a965a96019dba6c0f4c-sm.webp
public/portfolio/1a965a96019dba6c0f4c.webp
public/portfolio/1b0dfced53c3c5b121b2-sm.webp
public/portfolio/1b0dfced53c3c5b121b2.webp
public/portfolio/1b84609322b18325427a-sm.webp
public/portfolio/1b84609322b18325427a.webp
public/portfolio/1bdb1b469ad0f9b34077-sm.webp
public/portfolio/1bdb1b469ad0f9b34077.webp
public/portfolio/1c2a82b5b22dc8b59287-sm.webp
public/portfolio/1c2a82b5b22dc8b59287.webp
public/portfolio/1c41da5844301c0f5ff7-sm.webp
public/portfolio/1c41da5844301c0f5ff7.webp
public/portfolio/1ca5e64c6ef0a3558da6-sm.webp
public/portfolio/1ca5e64c6ef0a3558da6.webp
public/portfolio/1cab0c0eeb59d81dd0d4-sm.webp
public/portfolio/1cab0c0eeb59d81dd0d4.webp
public/portfolio/1caf8217786cd0bebd65-sm.webp
public/portfolio/1caf8217786cd0bebd65.webp
public/portfolio/1cb86e73fdf28e1e1a42-sm.webp
public/portfolio/1cb86e73fdf28e1e1a42.webp
public/portfolio/1cba5c091a635026a45e-sm.webp
public/portfolio/1cba5c091a635026a45e.webp
public/portfolio/1ce26534f64149a32feb-sm.webp
public/portfolio/1ce26534f64149a32feb.webp
public/portfolio/1da681ea47abb4c31ca9-sm.webp
public/portfolio/1da681ea47abb4c31ca9.webp
public/portfolio/1ddd34e29234b8703189-sm.webp
public/portfolio/1ddd34e29234b8703189.webp
public/portfolio/1e6a26a7123007922ad5-sm.webp
public/portfolio/1e6a26a7123007922ad5.webp
public/portfolio/1e7bf2a15851c36d2c90-sm.webp
public/portfolio/1e7bf2a15851c36d2c90.webp
public/portfolio/1ed4ca0542b08e56c210-sm.webp
public/portfolio/1ed4ca0542b08e56c210.webp
public/portfolio/1fd000d81afc421f68f8-sm.webp
public/portfolio/1fd000d81afc421f68f8.webp
public/portfolio/201b6d274cc1839b063e-sm.webp
public/portfolio/201b6d274cc1839b063e.webp
public/portfolio/20a293ada2e0745c3a76-sm.webp
public/portfolio/20a293ada2e0745c3a76.webp
public/portfolio/20df8735b93aab97ea8d-sm.webp
public/portfolio/20df8735b93aab97ea8d.webp
public/portfolio/210177ca4b4b7ca8a9a7-sm.webp
public/portfolio/210177ca4b4b7ca8a9a7.webp
public/portfolio/216d6c05e0bbd949dbd9-sm.webp
public/portfolio/216d6c05e0bbd949dbd9.webp
public/portfolio/22f92e7dba4ea5cdd499-sm.webp
public/portfolio/22f92e7dba4ea5cdd499.webp
public/portfolio/23296e9089e43221994d-sm.webp
public/portfolio/23296e9089e43221994d.webp
public/portfolio/23775a786880ff6d318d-sm.webp
public/portfolio/23775a786880ff6d318d.webp
public/portfolio/2452c76c6f1f9e5a0509-sm.webp
public/portfolio/2452c76c6f1f9e5a0509.webp
public/portfolio/24aeba9f35f25d160656-sm.webp
public/portfolio/24aeba9f35f25d160656.webp
public/portfolio/24bd35bbe9d136d05fdd-sm.webp
public/portfolio/24bd35bbe9d136d05fdd.webp
public/portfolio/25522630c300914d60a0-sm.webp
public/portfolio/25522630c300914d60a0.webp
public/portfolio/2559aa0a0298ebfbada3-sm.webp
public/portfolio/2559aa0a0298ebfbada3.webp
public/portfolio/258ec6b077152265e034-sm.webp
public/portfolio/258ec6b077152265e034.webp
public/portfolio/26c1ca580e89964c3158-sm.webp
public/portfolio/26c1ca580e89964c3158.webp
public/portfolio/26c67263e730a60c4a39-sm.webp
public/portfolio/26c67263e730a60c4a39.webp
public/portfolio/27ed2dab0193cd5a3793-sm.webp
public/portfolio/27ed2dab0193cd5a3793.webp
public/portfolio/28136f9135d6dd14ab50-sm.webp
public/portfolio/28136f9135d6dd14ab50.webp
public/portfolio/2aa14409fab3a9367551-sm.webp
public/portfolio/2aa14409fab3a9367551.webp
public/portfolio/2ba01514f8f4435cea50-sm.webp
public/portfolio/2ba01514f8f4435cea50.webp
public/portfolio/2c392a925756314bd5ac-sm.webp
public/portfolio/2c392a925756314bd5ac.webp
public/portfolio/2c47b291b02cadceae06-sm.webp
public/portfolio/2c47b291b02cadceae06.webp
public/portfolio/2c60e2b7972102edfed7-sm.webp
public/portfolio/2c60e2b7972102edfed7.webp
public/portfolio/2c9976e431ff0b4eb14b-sm.webp
public/portfolio/2c9976e431ff0b4eb14b.webp
public/portfolio/2cae4135a92991ec13a1-sm.webp
public/portfolio/2cae4135a92991ec13a1.webp
public/portfolio/2cc2ef853e3107eceb6e-sm.webp
public/portfolio/2cc2ef853e3107eceb6e.webp
public/portfolio/2cc6b56322a73bc7073a-sm.webp
public/portfolio/2cc6b56322a73bc7073a.webp
public/portfolio/2ceb12bc4e72f07b734b-sm.webp
public/portfolio/2ceb12bc4e72f07b734b.webp
public/portfolio/2cf6f002a88ea63889e7-sm.webp
public/portfolio/2cf6f002a88ea63889e7.webp
public/portfolio/2de14f57b687410c7d0e-sm.webp
public/portfolio/2de14f57b687410c7d0e.webp
public/portfolio/2de3166eebfe53a25c14-sm.webp
public/portfolio/2de3166eebfe53a25c14.webp
public/portfolio/2e3d03c429967447dfbb-sm.webp
public/portfolio/2e3d03c429967447dfbb.webp
public/portfolio/2e74f1ccea226356db0d-sm.webp
public/portfolio/2e74f1ccea226356db0d.webp
public/portfolio/2f41ad2223be06c1d64e-sm.webp
public/portfolio/2f41ad2223be06c1d64e.webp
public/portfolio/2fc042c337523971b691-sm.webp
public/portfolio/2fc042c337523971b691.webp
public/portfolio/3044c73d77293ba7199f-sm.webp
public/portfolio/3044c73d77293ba7199f.webp
public/portfolio/304f4576a7e62431e6bc-sm.webp
public/portfolio/304f4576a7e62431e6bc.webp
public/portfolio/306eaa09cd116d26eddb-sm.webp
public/portfolio/306eaa09cd116d26eddb.webp
public/portfolio/3080495723f346fa4557-sm.webp
public/portfolio/3080495723f346fa4557.webp
public/portfolio/30e377e6648103f7025e-sm.webp
public/portfolio/30e377e6648103f7025e.webp
public/portfolio/31711f8ec4f655d257cb-sm.webp
public/portfolio/31711f8ec4f655d257cb.webp
public/portfolio/31d2b481cf34a4a33442-sm.webp
public/portfolio/31d2b481cf34a4a33442.webp
public/portfolio/32a54cac3d1197853bcd-sm.webp
public/portfolio/32a54cac3d1197853bcd.webp
public/portfolio/331acdc82067af2f38c2-sm.webp
public/portfolio/331acdc82067af2f38c2.webp
public/portfolio/341140f799b19685b580-sm.webp
public/portfolio/341140f799b19685b580.webp
public/portfolio/35c7d40e05b3a4e3b160-sm.webp
public/portfolio/35c7d40e05b3a4e3b160.webp
public/portfolio/369e951e4c1ab3b6654d-sm.webp
public/portfolio/369e951e4c1ab3b6654d.webp
public/portfolio/37933a94772537c18efd-sm.webp
public/portfolio/37933a94772537c18efd.webp
public/portfolio/37ec05cb742e768a6691-sm.webp
public/portfolio/37ec05cb742e768a6691.webp
public/portfolio/3805abec5766a71de484-sm.webp
public/portfolio/3805abec5766a71de484.webp
public/portfolio/38155cb5611e696f3db0-sm.webp
public/portfolio/38155cb5611e696f3db0.webp
public/portfolio/384ea7d8f359aaf138ce-sm.webp
public/portfolio/384ea7d8f359aaf138ce.webp
public/portfolio/38a847a8fbb04617b9fd-sm.webp
public/portfolio/38a847a8fbb04617b9fd.webp
public/portfolio/38b9ff9b31d554b93ddf-sm.webp
public/portfolio/38b9ff9b31d554b93ddf.webp
public/portfolio/3a2c3f881047e7e2d337-sm.webp
public/portfolio/3a2c3f881047e7e2d337.webp
public/portfolio/3a43724a360e2557bbe0-sm.webp
public/portfolio/3a43724a360e2557bbe0.webp
public/portfolio/3a511a668ef4c2be238c-sm.webp
public/portfolio/3a511a668ef4c2be238c.webp
public/portfolio/3ab2a8be1ac517a43f6f-sm.webp
public/portfolio/3ab2a8be1ac517a43f6f.webp
public/portfolio/3b23e7df03d73121d69f-sm.webp
public/portfolio/3b23e7df03d73121d69f.webp
public/portfolio/3b5de6dc9791c6216963-sm.webp
public/portfolio/3b5de6dc9791c6216963.webp
public/portfolio/3bcf1361fac2a36623a5-sm.webp
public/portfolio/3bcf1361fac2a36623a5.webp
public/portfolio/3bd65f58bc6f67deb257-sm.webp
public/portfolio/3bd65f58bc6f67deb257.webp
public/portfolio/3c1b2eda4c49c28bd655-sm.webp
public/portfolio/3c1b2eda4c49c28bd655.webp
public/portfolio/3c6e7933d3785225516d-sm.webp
public/portfolio/3c6e7933d3785225516d.webp
public/portfolio/3c8b94be8cc9953a473a-sm.webp
public/portfolio/3c8b94be8cc9953a473a.webp
public/portfolio/3d1cc5c03ec024cb658a-sm.webp
public/portfolio/3d1cc5c03ec024cb658a.webp
public/portfolio/3db4681d8c6d48e910fb-sm.webp
public/portfolio/3db4681d8c6d48e910fb.webp
public/portfolio/3dca5850272cb2725105-sm.webp
public/portfolio/3dca5850272cb2725105.webp
public/portfolio/3dfebe80517ae67a9d88-sm.webp
public/portfolio/3dfebe80517ae67a9d88.webp
public/portfolio/3e7de8469ac77a76805f-sm.webp
public/portfolio/3e7de8469ac77a76805f.webp
public/portfolio/3f9dd2c050d282a328e9-sm.webp
public/portfolio/3f9dd2c050d282a328e9.webp
public/portfolio/40256647c34f697b551c-sm.webp
public/portfolio/40256647c34f697b551c.webp
public/portfolio/4025c78c4908ad5d5f55-sm.webp
public/portfolio/4025c78c4908ad5d5f55.webp
public/portfolio/4082fe2ecbd2531fd44f-sm.webp
public/portfolio/4082fe2ecbd2531fd44f.webp
public/portfolio/40c10c9d0dc43785856d-sm.webp
public/portfolio/40c10c9d0dc43785856d.webp
public/portfolio/4138a33dc1977c256ccb-sm.webp
public/portfolio/4138a33dc1977c256ccb.webp
public/portfolio/41ffe0f2e0180e0e6471-sm.webp
public/portfolio/41ffe0f2e0180e0e6471.webp
public/portfolio/4236943218981fc33924-sm.webp
public/portfolio/4236943218981fc33924.webp
public/portfolio/42529c355d78bf8a368b-sm.webp
public/portfolio/42529c355d78bf8a368b.webp
public/portfolio/42b11518b8af8d009652-sm.webp
public/portfolio/42b11518b8af8d009652.webp
public/portfolio/42fba05b2d15e8a47a41-sm.webp
public/portfolio/42fba05b2d15e8a47a41.webp
public/portfolio/4321cf445c47c663b086-sm.webp
public/portfolio/4321cf445c47c663b086.webp
public/portfolio/448c9ff9f59067f072e5-sm.webp
public/portfolio/448c9ff9f59067f072e5.webp
public/portfolio/44bcf06fe40313eba49f-sm.webp
public/portfolio/44bcf06fe40313eba49f.webp
public/portfolio/456abebb3c206a5cdc77-sm.webp
public/portfolio/456abebb3c206a5cdc77.webp
public/portfolio/456da1c9ea2bc51c6506-sm.webp
public/portfolio/456da1c9ea2bc51c6506.webp
public/portfolio/45cedf63ba6f3be76888-sm.webp
public/portfolio/45cedf63ba6f3be76888.webp
public/portfolio/45dabb1977cb8259fa05-sm.webp
public/portfolio/45dabb1977cb8259fa05.webp
public/portfolio/461cac86cad0110342bc-sm.webp
public/portfolio/461cac86cad0110342bc.webp
public/portfolio/46dfdd8a0f60789dde72-sm.webp
public/portfolio/46dfdd8a0f60789dde72.webp
public/portfolio/472fc2a281ca4030cee7-sm.webp
public/portfolio/472fc2a281ca4030cee7.webp
public/portfolio/481e43721a5c1636865a-sm.webp
public/portfolio/481e43721a5c1636865a.webp
public/portfolio/4858bf7c58f7cde5b85a-sm.webp
public/portfolio/4858bf7c58f7cde5b85a.webp
public/portfolio/48cc9c6aeb560e58f88d-sm.webp
public/portfolio/48cc9c6aeb560e58f88d.webp
public/portfolio/4970f31a5e125893e80f-sm.webp
public/portfolio/4970f31a5e125893e80f.webp
public/portfolio/49f5fc75e22c492aaf61-sm.webp
public/portfolio/49f5fc75e22c492aaf61.webp
public/portfolio/4abc4a71977e7fa7e225-sm.webp
public/portfolio/4abc4a71977e7fa7e225.webp
public/portfolio/4ad154a0f62c39cb7231-sm.webp
public/portfolio/4ad154a0f62c39cb7231.webp
public/portfolio/4ad6d303b6ee91e162f3-sm.webp
public/portfolio/4ad6d303b6ee91e162f3.webp
public/portfolio/4b3c72e7cd3d9c41c95d-sm.webp
public/portfolio/4b3c72e7cd3d9c41c95d.webp
public/portfolio/4bb3aed9349bd2e0abc1-sm.webp
public/portfolio/4bb3aed9349bd2e0abc1.webp
public/portfolio/4bbc4809ad99d19a0980-sm.webp
public/portfolio/4bbc4809ad99d19a0980.webp
public/portfolio/4c384fb2f4be9a840293-sm.webp
public/portfolio/4c384fb2f4be9a840293.webp
public/portfolio/4cccfe16f8efcad4af5a-sm.webp
public/portfolio/4cccfe16f8efcad4af5a.webp
public/portfolio/4cf5bb5963f91feac181-sm.webp
public/portfolio/4cf5bb5963f91feac181.webp
public/portfolio/4d8a0bd384b887ee8e10-sm.webp
public/portfolio/4d8a0bd384b887ee8e10.webp
public/portfolio/4d94d0ea47d5ea062dac-sm.webp
public/portfolio/4d94d0ea47d5ea062dac.webp
public/portfolio/4dcfa92b27c3a7376fed-sm.webp
public/portfolio/4dcfa92b27c3a7376fed.webp
public/portfolio/4e3bcfa50d62fe444180-sm.webp
public/portfolio/4e3bcfa50d62fe444180.webp
public/portfolio/4e582b4292143d56eea5-sm.webp
public/portfolio/4e582b4292143d56eea5.webp
public/portfolio/4e6ab0039a887a7680a3-sm.webp
public/portfolio/4e6ab0039a887a7680a3.webp
public/portfolio/4e8304ea961a8bca2f1c-sm.webp
public/portfolio/4e8304ea961a8bca2f1c.webp
public/portfolio/4ea9484c117f1c28c996-sm.webp
public/portfolio/4ea9484c117f1c28c996.webp
public/portfolio/4ec0b35064886defb5bd-sm.webp
public/portfolio/4ec0b35064886defb5bd.webp
public/portfolio/4ee23382857a839baeb4-sm.webp
public/portfolio/4ee23382857a839baeb4.webp
public/portfolio/4eefbc822239e13171d7-sm.webp
public/portfolio/4eefbc822239e13171d7.webp
public/portfolio/4f0865aaa3265baa3baf-sm.webp
public/portfolio/4f0865aaa3265baa3baf.webp
public/portfolio/4f104039ca21eda6d272-sm.webp
public/portfolio/4f104039ca21eda6d272.webp
public/portfolio/4f147e61b934e4664fb4-sm.webp
public/portfolio/4f147e61b934e4664fb4.webp
public/portfolio/4f2655d187e101f129ff-sm.webp
public/portfolio/4f2655d187e101f129ff.webp
public/portfolio/4f635cf2af847cd150d8-sm.webp
public/portfolio/4f635cf2af847cd150d8.webp
public/portfolio/4f9ce6636ba982b7568c-sm.webp
public/portfolio/4f9ce6636ba982b7568c.webp
public/portfolio/4fc8bce15a92ace85f64-sm.webp
public/portfolio/4fc8bce15a92ace85f64.webp
public/portfolio/500859f5765cbb227e13-sm.webp
public/portfolio/500859f5765cbb227e13.webp
public/portfolio/500a082427f0ad8a4690-sm.webp
public/portfolio/500a082427f0ad8a4690.webp
public/portfolio/50e36d079e78dd21dfcf-sm.webp
public/portfolio/50e36d079e78dd21dfcf.webp
public/portfolio/5159ef1cbaee5b6d796f-sm.webp
public/portfolio/5159ef1cbaee5b6d796f.webp
public/portfolio/51a3c276deac2937537c-sm.webp
public/portfolio/51a3c276deac2937537c.webp
public/portfolio/51bac68384b0df055cbb-sm.webp
public/portfolio/51bac68384b0df055cbb.webp
public/portfolio/530e155d157259d52851-sm.webp
public/portfolio/530e155d157259d52851.webp
public/portfolio/533585901e3476947038-sm.webp
public/portfolio/533585901e3476947038.webp
public/portfolio/54342ca024966181d730-sm.webp
public/portfolio/54342ca024966181d730.webp
public/portfolio/545cf1a0383f4b310487-sm.webp
public/portfolio/545cf1a0383f4b310487.webp
public/portfolio/54ae087fc993218dc1ec-sm.webp
public/portfolio/54ae087fc993218dc1ec.webp
public/portfolio/5598ad8d99ded6c3457d-sm.webp
public/portfolio/5598ad8d99ded6c3457d.webp
public/portfolio/55ea8c92146e138c7865-sm.webp
public/portfolio/55ea8c92146e138c7865.webp
public/portfolio/56cf20f7c395db1876ca-sm.webp
public/portfolio/56cf20f7c395db1876ca.webp
public/portfolio/56ea43383fa5513e0d18-sm.webp
public/portfolio/56ea43383fa5513e0d18.webp
public/portfolio/57e20d76d2a6c960a622-sm.webp
public/portfolio/57e20d76d2a6c960a622.webp
public/portfolio/5acf17f410fd41425ed0-sm.webp
public/portfolio/5acf17f410fd41425ed0.webp
public/portfolio/5b6a23bdb0a9ade7fe87-sm.webp
public/portfolio/5b6a23bdb0a9ade7fe87.webp
public/portfolio/5b7a48ae34289c486a0c-sm.webp
public/portfolio/5b7a48ae34289c486a0c.webp
public/portfolio/5b8cc89d3d5ef91860c9-sm.webp
public/portfolio/5b8cc89d3d5ef91860c9.webp
public/portfolio/5c004e11b8e63c2ed39c-sm.webp
public/portfolio/5c004e11b8e63c2ed39c.webp
public/portfolio/5cb1c877232d910dd8f5-sm.webp
public/portfolio/5cb1c877232d910dd8f5.webp
public/portfolio/5d00a719601e93f7900a-sm.webp
public/portfolio/5d00a719601e93f7900a.webp
public/portfolio/5da1fa03cacad21b69a0-sm.webp
public/portfolio/5da1fa03cacad21b69a0.webp
public/portfolio/5de26133bd010c438c10-sm.webp
public/portfolio/5de26133bd010c438c10.webp
public/portfolio/5e282f50ebda2c124ec2-sm.webp
public/portfolio/5e282f50ebda2c124ec2.webp
public/portfolio/5e3605b2fc7b092f7109-sm.webp
public/portfolio/5e3605b2fc7b092f7109.webp
public/portfolio/5e6395dad81f5804e0e6-sm.webp
public/portfolio/5e6395dad81f5804e0e6.webp
public/portfolio/5f684ff7c889d06ccaf0-sm.webp
public/portfolio/5f684ff7c889d06ccaf0.webp
public/portfolio/5f9ef26c294f3f39f6e1-sm.webp
public/portfolio/5f9ef26c294f3f39f6e1.webp
public/portfolio/5fa466568b6081dc8dba-sm.webp
public/portfolio/5fa466568b6081dc8dba.webp
public/portfolio/6053a073ef7685f0e722-sm.webp
public/portfolio/6053a073ef7685f0e722.webp
public/portfolio/60546ce6297c95b015a4-sm.webp
public/portfolio/60546ce6297c95b015a4.webp
public/portfolio/6120286cd9dc17df0795-sm.webp
public/portfolio/6120286cd9dc17df0795.webp
public/portfolio/616b0a8fdaee7836c2cf-sm.webp
public/portfolio/616b0a8fdaee7836c2cf.webp
public/portfolio/61afc5d3d64095451a49-sm.webp
public/portfolio/61afc5d3d64095451a49.webp
public/portfolio/620992ecaf274b325064-sm.webp
public/portfolio/620992ecaf274b325064.webp
public/portfolio/631eceb4c4b54f6a0885-sm.webp
public/portfolio/631eceb4c4b54f6a0885.webp
public/portfolio/63b59539194f91867681-sm.webp
public/portfolio/63b59539194f91867681.webp
public/portfolio/63f5356b0528efe7ba9d-sm.webp
public/portfolio/63f5356b0528efe7ba9d.webp
public/portfolio/649d96eb4273d973f954-sm.webp
public/portfolio/649d96eb4273d973f954.webp
public/portfolio/64c08d6e1e43832eec3e-sm.webp
public/portfolio/64c08d6e1e43832eec3e.webp
public/portfolio/65b91c3857625e318a76-sm.webp
public/portfolio/65b91c3857625e318a76.webp
public/portfolio/65cf8deeea8c4df8cf1c-sm.webp
public/portfolio/65cf8deeea8c4df8cf1c.webp
public/portfolio/66c1a6ff3fda22cbd430-sm.webp
public/portfolio/66c1a6ff3fda22cbd430.webp
public/portfolio/671068d6fcb8476c9794-sm.webp
public/portfolio/671068d6fcb8476c9794.webp
public/portfolio/675179c39628e414fbe3-sm.webp
public/portfolio/675179c39628e414fbe3.webp
public/portfolio/67a25ddd4202766e6a17-sm.webp
public/portfolio/67a25ddd4202766e6a17.webp
public/portfolio/67ae94717825e0c936fc-sm.webp
public/portfolio/67ae94717825e0c936fc.webp
public/portfolio/682f9da34363e1e2b1c0-sm.webp
public/portfolio/682f9da34363e1e2b1c0.webp
public/portfolio/68af8253f03fc1b0cbbc-sm.webp
public/portfolio/68af8253f03fc1b0cbbc.webp
public/portfolio/68b7c4269266ea58028b-sm.webp
public/portfolio/68b7c4269266ea58028b.webp
public/portfolio/68ef2b1532ab6a64d425-sm.webp
public/portfolio/68ef2b1532ab6a64d425.webp
public/portfolio/69ebb489c0531a00e434-sm.webp
public/portfolio/69ebb489c0531a00e434.webp
public/portfolio/69f59dff47fb4c29ddb3-sm.webp
public/portfolio/69f59dff47fb4c29ddb3.webp
public/portfolio/6a0e7dee5061e7735787-sm.webp
public/portfolio/6a0e7dee5061e7735787.webp
public/portfolio/6a16d82146da125d9fa8-sm.webp
public/portfolio/6a16d82146da125d9fa8.webp
public/portfolio/6a6b12bd1c99ae7d1fd2-sm.webp
public/portfolio/6a6b12bd1c99ae7d1fd2.webp
public/portfolio/6a8b6dff8b178c0b11ce-sm.webp
public/portfolio/6a8b6dff8b178c0b11ce.webp
public/portfolio/6aa493c05f006eab5b8b-sm.webp
public/portfolio/6aa493c05f006eab5b8b.webp
public/portfolio/6aab1de99747cb2eae92-sm.webp
public/portfolio/6aab1de99747cb2eae92.webp
public/portfolio/6ad0fdd4eed204336fa0-sm.webp
public/portfolio/6ad0fdd4eed204336fa0.webp
public/portfolio/6ad7464bbd88b64cac77-sm.webp
public/portfolio/6ad7464bbd88b64cac77.webp
public/portfolio/6ae9f717d8a9266c1df6-sm.webp
public/portfolio/6ae9f717d8a9266c1df6.webp
public/portfolio/6b19348687098803c4ca-sm.webp
public/portfolio/6b19348687098803c4ca.webp
public/portfolio/6b5537e376e8b4da83d9-sm.webp
public/portfolio/6b5537e376e8b4da83d9.webp
public/portfolio/6b58b8002a5c68d9ab72-sm.webp
public/portfolio/6b58b8002a5c68d9ab72.webp
public/portfolio/6bea59c8d93217a378b9-sm.webp
public/portfolio/6bea59c8d93217a378b9.webp
public/portfolio/6c22de4b91fab469a645-sm.webp
public/portfolio/6c22de4b91fab469a645.webp
public/portfolio/6c680987a7830bba2e86-sm.webp
public/portfolio/6c680987a7830bba2e86.webp
public/portfolio/6d6642b10548fc7f66d3-sm.webp
public/portfolio/6d6642b10548fc7f66d3.webp
public/portfolio/6d8494ca3c31f8117985-sm.webp
public/portfolio/6d8494ca3c31f8117985.webp
public/portfolio/6d870520648314203a03-sm.webp
public/portfolio/6d870520648314203a03.webp
public/portfolio/6dc15a3b4b27a7e0de2b-sm.webp
public/portfolio/6dc15a3b4b27a7e0de2b.webp
public/portfolio/6df5d9dcadca7c027a2a-sm.webp
public/portfolio/6df5d9dcadca7c027a2a.webp
public/portfolio/6e30cfcf1dc6cbd28139-sm.webp
public/portfolio/6e30cfcf1dc6cbd28139.webp
public/portfolio/70b210f1e3b478fbff48-sm.webp
public/portfolio/70b210f1e3b478fbff48.webp
public/portfolio/70d947026dfa4bc370b4-sm.webp
public/portfolio/70d947026dfa4bc370b4.webp
public/portfolio/71357ad63efc93d13bd9-sm.webp
public/portfolio/71357ad63efc93d13bd9.webp
public/portfolio/713a504adb71a7fd98d7-sm.webp
public/portfolio/713a504adb71a7fd98d7.webp
public/portfolio/716ab5dca6393932b615-sm.webp
public/portfolio/716ab5dca6393932b615.webp
public/portfolio/73876152c4ea9ff84c9d-sm.webp
public/portfolio/73876152c4ea9ff84c9d.webp
public/portfolio/73a6bb9f580363ee79b6-sm.webp
public/portfolio/73a6bb9f580363ee79b6.webp
public/portfolio/73e5e488156c32d70c18-sm.webp
public/portfolio/73e5e488156c32d70c18.webp
public/portfolio/742d107e6175069e5c54-sm.webp
public/portfolio/742d107e6175069e5c54.webp
public/portfolio/74e06cc6e38de202e5ce-sm.webp
public/portfolio/74e06cc6e38de202e5ce.webp
public/portfolio/752c4ed9937bb213b070-sm.webp
public/portfolio/752c4ed9937bb213b070.webp
public/portfolio/75a4a167daaad97a3eb0-sm.webp
public/portfolio/75a4a167daaad97a3eb0.webp
public/portfolio/75bff478856c20f931ef-sm.webp
public/portfolio/75bff478856c20f931ef.webp
public/portfolio/76b98c42ed0c83d668ba-sm.webp
public/portfolio/76b98c42ed0c83d668ba.webp
public/portfolio/771a24146d0f96a9359d-sm.webp
public/portfolio/771a24146d0f96a9359d.webp
public/portfolio/77769f8026b8aa075555-sm.webp
public/portfolio/77769f8026b8aa075555.webp
public/portfolio/77a9db356caa322c3218-sm.webp
public/portfolio/77a9db356caa322c3218.webp
public/portfolio/77c3ca606a41480b7e20-sm.webp
public/portfolio/77c3ca606a41480b7e20.webp
public/portfolio/78570a0d019261e3538b-sm.webp
public/portfolio/78570a0d019261e3538b.webp
public/portfolio/78a6d7f58d8547bf202a-sm.webp
public/portfolio/78a6d7f58d8547bf202a.webp
public/portfolio/7a4305bda65dbbb2f172-sm.webp
public/portfolio/7a4305bda65dbbb2f172.webp
public/portfolio/7aaa590ebee6562b581f-sm.webp
public/portfolio/7aaa590ebee6562b581f.webp
public/portfolio/7afa5208223287e25dcb-sm.webp
public/portfolio/7afa5208223287e25dcb.webp
public/portfolio/7cd4db2a92323949353a-sm.webp
public/portfolio/7cd4db2a92323949353a.webp
public/portfolio/7d0c46213e7c210361d5-sm.webp
public/portfolio/7d0c46213e7c210361d5.webp
public/portfolio/7d26887c9982517c8d0b-sm.webp
public/portfolio/7d26887c9982517c8d0b.webp
public/portfolio/7ddb4212fc03f995f0c8-sm.webp
public/portfolio/7ddb4212fc03f995f0c8.webp
public/portfolio/7e45bf7ef69514eb5cdd-sm.webp
public/portfolio/7e45bf7ef69514eb5cdd.webp
public/portfolio/7ef1ee7b51af809bb153-sm.webp
public/portfolio/7ef1ee7b51af809bb153.webp
public/portfolio/7f39db4456d801df7821-sm.webp
public/portfolio/7f39db4456d801df7821.webp
public/portfolio/811b97c695b348e00819-sm.webp
public/portfolio/811b97c695b348e00819.webp
public/portfolio/819e4f785cf2eac82d22-sm.webp
public/portfolio/819e4f785cf2eac82d22.webp
public/portfolio/823335bfb412e2a7104c-sm.webp
public/portfolio/823335bfb412e2a7104c.webp
public/portfolio/8253ec13ce46c0648438-sm.webp
public/portfolio/8253ec13ce46c0648438.webp
public/portfolio/839dffc2ad015d1eb493-sm.webp
public/portfolio/839dffc2ad015d1eb493.webp
public/portfolio/83cb09e56e1ceac63026-sm.webp
public/portfolio/83cb09e56e1ceac63026.webp
public/portfolio/84938f8a8cdb485aaf31-sm.webp
public/portfolio/84938f8a8cdb485aaf31.webp
public/portfolio/84986d6a7d1e860b03b4-sm.webp
public/portfolio/84986d6a7d1e860b03b4.webp
public/portfolio/84baad19ec88861228fa-sm.webp
public/portfolio/84baad19ec88861228fa.webp
public/portfolio/8527b11a1521261e8c62-sm.webp
public/portfolio/8527b11a1521261e8c62.webp
public/portfolio/859c2911f3a2ed1aedf8-sm.webp
public/portfolio/859c2911f3a2ed1aedf8.webp
public/portfolio/85db73ca0b2a944fa352-sm.webp
public/portfolio/85db73ca0b2a944fa352.webp
public/portfolio/860788b080590b56c322-sm.webp
public/portfolio/860788b080590b56c322.webp
public/portfolio/86338c2bab777208e9c2-sm.webp
public/portfolio/86338c2bab777208e9c2.webp
public/portfolio/86722bf4be30f8a78241-sm.webp
public/portfolio/86722bf4be30f8a78241.webp
public/portfolio/86763f9685909536b309-sm.webp
public/portfolio/86763f9685909536b309.webp
public/portfolio/86a1f0f85cfaa4306f29-sm.webp
public/portfolio/86a1f0f85cfaa4306f29.webp
public/portfolio/86d3b19f7b91106fda00-sm.webp
public/portfolio/86d3b19f7b91106fda00.webp
public/portfolio/86f82d77b47385b11965-sm.webp
public/portfolio/86f82d77b47385b11965.webp
public/portfolio/86ff08a2f5a995f2e0ca-sm.webp
public/portfolio/86ff08a2f5a995f2e0ca.webp
public/portfolio/8748142c59ab62f90e52-sm.webp
public/portfolio/8748142c59ab62f90e52.webp
public/portfolio/874b804121e4e83fd162-sm.webp
public/portfolio/874b804121e4e83fd162.webp
public/portfolio/88232a1c8ab0b6f0b73d-sm.webp
public/portfolio/88232a1c8ab0b6f0b73d.webp
public/portfolio/889e670c09d9fb27065f-sm.webp
public/portfolio/889e670c09d9fb27065f.webp
public/portfolio/88beb1011b91b31e5b22-sm.webp
public/portfolio/88beb1011b91b31e5b22.webp
public/portfolio/88d51ecb4ea6d384defb-sm.webp
public/portfolio/88d51ecb4ea6d384defb.webp
public/portfolio/8950bbe085cf49d21613-sm.webp
public/portfolio/8950bbe085cf49d21613.webp
public/portfolio/8a01f69a4337cd1c9e22-sm.webp
public/portfolio/8a01f69a4337cd1c9e22.webp
public/portfolio/8a1ae257e64cc9a5f78a-sm.webp
public/portfolio/8a1ae257e64cc9a5f78a.webp
public/portfolio/8a4cc667ec936b8b25c7-sm.webp
public/portfolio/8a4cc667ec936b8b25c7.webp
public/portfolio/8ae0b8211f717b658c51-sm.webp
public/portfolio/8ae0b8211f717b658c51.webp
public/portfolio/8ba20401eee74bba7386-sm.webp
public/portfolio/8ba20401eee74bba7386.webp
public/portfolio/8bb575346691a1b64432-sm.webp
public/portfolio/8bb575346691a1b64432.webp
public/portfolio/8bb856abbf512faf54d7-sm.webp
public/portfolio/8bb856abbf512faf54d7.webp
public/portfolio/8c6eec4b13848d6b6558-sm.webp
public/portfolio/8c6eec4b13848d6b6558.webp
public/portfolio/8ce6100e824b79df4c52-sm.webp
public/portfolio/8ce6100e824b79df4c52.webp
public/portfolio/8d9801f7d740a16a9d9d-sm.webp
public/portfolio/8d9801f7d740a16a9d9d.webp
public/portfolio/8d9b606e6eea54cfbe22-sm.webp
public/portfolio/8d9b606e6eea54cfbe22.webp
public/portfolio/8dce2bc1f4433a7f479e-sm.webp
public/portfolio/8dce2bc1f4433a7f479e.webp
public/portfolio/8e056549c35c8181d421-sm.webp
public/portfolio/8e056549c35c8181d421.webp
public/portfolio/8e235c5267976a2785ba-sm.webp
public/portfolio/8e235c5267976a2785ba.webp
public/portfolio/8e3990ec075f9e49666c-sm.webp
public/portfolio/8e3990ec075f9e49666c.webp
public/portfolio/8e45ce525ac3532804c7-sm.webp
public/portfolio/8e45ce525ac3532804c7.webp
public/portfolio/8eea391f516fe3bcb506-sm.webp
public/portfolio/8eea391f516fe3bcb506.webp
public/portfolio/8f17b82018bf82fef143-sm.webp
public/portfolio/8f17b82018bf82fef143.webp
public/portfolio/8f18120ed5db3ce6def2-sm.webp
public/portfolio/8f18120ed5db3ce6def2.webp
public/portfolio/90443480adb55ab794bc-sm.webp
public/portfolio/90443480adb55ab794bc.webp
public/portfolio/906ac5372ddaeeca4620-sm.webp
public/portfolio/906ac5372ddaeeca4620.webp
public/portfolio/90a48353ec558b1fb194-sm.webp
public/portfolio/90a48353ec558b1fb194.webp
public/portfolio/912fa0bc7a16fd492301-sm.webp
public/portfolio/912fa0bc7a16fd492301.webp
public/portfolio/91374427ba64ee5604d6-sm.webp
public/portfolio/91374427ba64ee5604d6.webp
public/portfolio/91adad915bc05137d13d-sm.webp
public/portfolio/91adad915bc05137d13d.webp
public/portfolio/91f1ca739bab8a1bd846-sm.webp
public/portfolio/91f1ca739bab8a1bd846.webp
public/portfolio/92d12b5915021a510f82-sm.webp
public/portfolio/92d12b5915021a510f82.webp
public/portfolio/944bed415b25e4d35be0-sm.webp
public/portfolio/944bed415b25e4d35be0.webp
public/portfolio/948304a587c707ce4c14-sm.webp
public/portfolio/948304a587c707ce4c14.webp
public/portfolio/94d3f38df298e7da482a-sm.webp
public/portfolio/94d3f38df298e7da482a.webp
public/portfolio/952ae811d5195bbc914c-sm.webp
public/portfolio/952ae811d5195bbc914c.webp
public/portfolio/956a899dcf3cba3efbfe-sm.webp
public/portfolio/956a899dcf3cba3efbfe.webp
public/portfolio/956d43b7ff46e62a3999-sm.webp
public/portfolio/956d43b7ff46e62a3999.webp
public/portfolio/95fe4ef5bc1f323e50e7-sm.webp
public/portfolio/95fe4ef5bc1f323e50e7.webp
public/portfolio/9639e0199719dd7a815f-sm.webp
public/portfolio/9639e0199719dd7a815f.webp
public/portfolio/9655c22f548785611dea-sm.webp
public/portfolio/9655c22f548785611dea.webp
public/portfolio/96815c457f7ddd259857-sm.webp
public/portfolio/96815c457f7ddd259857.webp
public/portfolio/9688726ad74e45c42ab1-sm.webp
public/portfolio/9688726ad74e45c42ab1.webp
public/portfolio/9694c544c662c9f06bca-sm.webp
public/portfolio/9694c544c662c9f06bca.webp
public/portfolio/96ed9f12611ead2a585d-sm.webp
public/portfolio/96ed9f12611ead2a585d.webp
public/portfolio/9762f096677b95b44933-sm.webp
public/portfolio/9762f096677b95b44933.webp
public/portfolio/9816923d071e750bfbcc-sm.webp
public/portfolio/9816923d071e750bfbcc.webp
public/portfolio/9a9e8f07772545c81ad4-sm.webp
public/portfolio/9a9e8f07772545c81ad4.webp
public/portfolio/9b8e2b261b1e9f45b136-sm.webp
public/portfolio/9b8e2b261b1e9f45b136.webp
public/portfolio/9c7a35a1db2a53ac485c-sm.webp
public/portfolio/9c7a35a1db2a53ac485c.webp
public/portfolio/9cbf2267581cafeaf536-sm.webp
public/portfolio/9cbf2267581cafeaf536.webp
public/portfolio/9cee78516d19cbd31526-sm.webp
public/portfolio/9cee78516d19cbd31526.webp
public/portfolio/9d599e0df1fa0fdc917e-sm.webp
public/portfolio/9d599e0df1fa0fdc917e.webp
public/portfolio/9e49eecd71d2f1761132-sm.webp
public/portfolio/9e49eecd71d2f1761132.webp
public/portfolio/a01c6a0c70ab1d74ec57-sm.webp
public/portfolio/a01c6a0c70ab1d74ec57.webp
public/portfolio/a03abdbb8da247e39145-sm.webp
public/portfolio/a03abdbb8da247e39145.webp
public/portfolio/a1fd1e0c3eaabbf7b8d3-sm.webp
public/portfolio/a1fd1e0c3eaabbf7b8d3.webp
public/portfolio/a20a062961fc314c3c75-sm.webp
public/portfolio/a20a062961fc314c3c75.webp
public/portfolio/a2317c8551779ac40e82-sm.webp
public/portfolio/a2317c8551779ac40e82.webp
public/portfolio/a24aee34c2ae2b3e6579-sm.webp
public/portfolio/a24aee34c2ae2b3e6579.webp
public/portfolio/a26434682261890ed803-sm.webp
public/portfolio/a26434682261890ed803.webp
public/portfolio/a2f76491c7358ad983f7-sm.webp
public/portfolio/a2f76491c7358ad983f7.webp
public/portfolio/a2ff9abaaca2edaaf7c1-sm.webp
public/portfolio/a2ff9abaaca2edaaf7c1.webp
public/portfolio/a32219eba07091da2f84-sm.webp
public/portfolio/a32219eba07091da2f84.webp
public/portfolio/a360339028c5235e3f25-sm.webp
public/portfolio/a360339028c5235e3f25.webp
public/portfolio/a38bc831861bc6b09dae-sm.webp
public/portfolio/a38bc831861bc6b09dae.webp
public/portfolio/a3f00b0e4f20752e923b-sm.webp
public/portfolio/a3f00b0e4f20752e923b.webp
public/portfolio/a56da2c30ec75c44eacd-sm.webp
public/portfolio/a56da2c30ec75c44eacd.webp
public/portfolio/a5929ce90fd679b07079-sm.webp
public/portfolio/a5929ce90fd679b07079.webp
public/portfolio/a63edfe55c57d0fa29bc-sm.webp
public/portfolio/a63edfe55c57d0fa29bc.webp
public/portfolio/a67d61c3a83d8957ca3e-sm.webp
public/portfolio/a67d61c3a83d8957ca3e.webp
public/portfolio/a6db144705f02462caae-sm.webp
public/portfolio/a6db144705f02462caae.webp
public/portfolio/a760dc1207c66a20e76b-sm.webp
public/portfolio/a760dc1207c66a20e76b.webp
public/portfolio/a762657eb11ac0d712c2-sm.webp
public/portfolio/a762657eb11ac0d712c2.webp
public/portfolio/a84f864b569035cac0a7-sm.webp
public/portfolio/a84f864b569035cac0a7.webp
public/portfolio/a893bf2d858f20effe60-sm.webp
public/portfolio/a893bf2d858f20effe60.webp
public/portfolio/a9a40787279e1e7424cb-sm.webp
public/portfolio/a9a40787279e1e7424cb.webp
public/portfolio/a9ec39981d02d6862562-sm.webp
public/portfolio/a9ec39981d02d6862562.webp
public/portfolio/aa3e68e315af501ae99b-sm.webp
public/portfolio/aa3e68e315af501ae99b.webp
public/portfolio/aaccc7b3d8f654bd8221-sm.webp
public/portfolio/aaccc7b3d8f654bd8221.webp
public/portfolio/ab0ce63e0055e20a2660-sm.webp
public/portfolio/ab0ce63e0055e20a2660.webp
public/portfolio/ab531470c2e4c958ae92-sm.webp
public/portfolio/ab531470c2e4c958ae92.webp
public/portfolio/ab98193b7fa65e022081-sm.webp
public/portfolio/ab98193b7fa65e022081.webp
public/portfolio/ac01d792934d53f78429-sm.webp
public/portfolio/ac01d792934d53f78429.webp
public/portfolio/ac3c8b19c7f58247d2a3-sm.webp
public/portfolio/ac3c8b19c7f58247d2a3.webp
public/portfolio/ac8cd0855d737d29e3b3-sm.webp
public/portfolio/ac8cd0855d737d29e3b3.webp
public/portfolio/ace07e0d832e9dcfb9f3-sm.webp
public/portfolio/ace07e0d832e9dcfb9f3.webp
public/portfolio/ad6b76e7dc69df809f75-sm.webp
public/portfolio/ad6b76e7dc69df809f75.webp
public/portfolio/adc94df2be9d9084a869-sm.webp
public/portfolio/adc94df2be9d9084a869.webp
public/portfolio/ae1e1b47c726d846dcda-sm.webp
public/portfolio/ae1e1b47c726d846dcda.webp
public/portfolio/ae75b80659eb1b4f6d92-sm.webp
public/portfolio/ae75b80659eb1b4f6d92.webp
public/portfolio/ae7988f0a0780c72e926-sm.webp
public/portfolio/ae7988f0a0780c72e926.webp
public/portfolio/afbe3b2b34d8122ee67a-sm.webp
public/portfolio/afbe3b2b34d8122ee67a.webp
public/portfolio/b0206e75104000c35312-sm.webp
public/portfolio/b0206e75104000c35312.webp
public/portfolio/b0478788fbc537f36f1f-sm.webp
public/portfolio/b0478788fbc537f36f1f.webp
public/portfolio/b05b2d029d4bd9bc5748-sm.webp
public/portfolio/b05b2d029d4bd9bc5748.webp
public/portfolio/b157d9be87620e925576-sm.webp
public/portfolio/b157d9be87620e925576.webp
public/portfolio/b21b0f9bd28b3ad6d5af-sm.webp
public/portfolio/b21b0f9bd28b3ad6d5af.webp
public/portfolio/b2a1a7d823c7461df126-sm.webp
public/portfolio/b2a1a7d823c7461df126.webp
public/portfolio/b2b4ea3a95b462c89931-sm.webp
public/portfolio/b2b4ea3a95b462c89931.webp
public/portfolio/b2cd55d38623b268005b-sm.webp
public/portfolio/b2cd55d38623b268005b.webp
public/portfolio/b405ba2aa4bdc08992b9-sm.webp
public/portfolio/b405ba2aa4bdc08992b9.webp
public/portfolio/b48f92a896acdf9e5897-sm.webp
public/portfolio/b48f92a896acdf9e5897.webp
public/portfolio/b4d2b00026056308abca-sm.webp
public/portfolio/b4d2b00026056308abca.webp
public/portfolio/b535fa8a2418178749f1-sm.webp
public/portfolio/b535fa8a2418178749f1.webp
public/portfolio/b6031cd8f80581b62ece-sm.webp
public/portfolio/b6031cd8f80581b62ece.webp
public/portfolio/b6399ad54f0c9a4748c9-sm.webp
public/portfolio/b6399ad54f0c9a4748c9.webp
public/portfolio/b737cc9044f7857db454-sm.webp
public/portfolio/b737cc9044f7857db454.webp
public/portfolio/b76a5375d6ebfb1cd45d-sm.webp
public/portfolio/b76a5375d6ebfb1cd45d.webp
public/portfolio/b77733d7ed2a753088a0-sm.webp
public/portfolio/b77733d7ed2a753088a0.webp
public/portfolio/b78059b07109abc22604-sm.webp
public/portfolio/b78059b07109abc22604.webp
public/portfolio/b79497e8faafbd3509a1-sm.webp
public/portfolio/b79497e8faafbd3509a1.webp
public/portfolio/b7f3ec685419115b7818-sm.webp
public/portfolio/b7f3ec685419115b7818.webp
public/portfolio/b97f65a2c22f8034e523-sm.webp
public/portfolio/b97f65a2c22f8034e523.webp
public/portfolio/b9a448c9ee42b9038509-sm.webp
public/portfolio/b9a448c9ee42b9038509.webp
public/portfolio/b9cf365ec1df97c41463-sm.webp
public/portfolio/b9cf365ec1df97c41463.webp
public/portfolio/baa2a20c707caad8b4e9-sm.webp
public/portfolio/baa2a20c707caad8b4e9.webp
public/portfolio/bb431d4d50ea05c88243-sm.webp
public/portfolio/bb431d4d50ea05c88243.webp
public/portfolio/bc2500cb569c46eb2f7c-sm.webp
public/portfolio/bc2500cb569c46eb2f7c.webp
public/portfolio/bc2b6e2513495e465f30-sm.webp
public/portfolio/bc2b6e2513495e465f30.webp
public/portfolio/bcd3621c101e9950bc32-sm.webp
public/portfolio/bcd3621c101e9950bc32.webp
public/portfolio/bcd5f7b0218c7513f7d4-sm.webp
public/portfolio/bcd5f7b0218c7513f7d4.webp
public/portfolio/bd33e570e16d3c197376-sm.webp
public/portfolio/bd33e570e16d3c197376.webp
public/portfolio/bd52675f76d046212683-sm.webp
public/portfolio/bd52675f76d046212683.webp
public/portfolio/bd69149da5af711076b0-sm.webp
public/portfolio/bd69149da5af711076b0.webp
public/portfolio/bd88f3dceda7c4a6a242-sm.webp
public/portfolio/bd88f3dceda7c4a6a242.webp
public/portfolio/bd9528cde86acfa0b9fa-sm.webp
public/portfolio/bd9528cde86acfa0b9fa.webp
public/portfolio/bebdeed0de86538c7aeb-sm.webp
public/portfolio/bebdeed0de86538c7aeb.webp
public/portfolio/bf9080907f1dd7a7dfaf-sm.webp
public/portfolio/bf9080907f1dd7a7dfaf.webp
public/portfolio/bfa4603772e7e0ee6c86-sm.webp
public/portfolio/bfa4603772e7e0ee6c86.webp
public/portfolio/bff5e973d0e4570429fc-sm.webp
public/portfolio/bff5e973d0e4570429fc.webp
public/portfolio/c00b7000ce86c8592e94-sm.webp
public/portfolio/c00b7000ce86c8592e94.webp
public/portfolio/c05355b6ac1629ec5040-sm.webp
public/portfolio/c05355b6ac1629ec5040.webp
public/portfolio/c0c1847ba46bc9ba12ce-sm.webp
public/portfolio/c0c1847ba46bc9ba12ce.webp
public/portfolio/c141eb4d3231a05b2dde-sm.webp
public/portfolio/c141eb4d3231a05b2dde.webp
public/portfolio/c331de5e5ebe3309c30e-sm.webp
public/portfolio/c331de5e5ebe3309c30e.webp
public/portfolio/c38c9a734dca4715f211-sm.webp
public/portfolio/c38c9a734dca4715f211.webp
public/portfolio/c4cfb48ab374765b57f9-sm.webp
public/portfolio/c4cfb48ab374765b57f9.webp
public/portfolio/c5668b3b58e00fede6ed-sm.webp
public/portfolio/c5668b3b58e00fede6ed.webp
public/portfolio/c5bec4555af58e546c30-sm.webp
public/portfolio/c5bec4555af58e546c30.webp
public/portfolio/c5d0365e0ef772ef7b3b-sm.webp
public/portfolio/c5d0365e0ef772ef7b3b.webp
public/portfolio/c6fdcb0f67c3d2eb3769-sm.webp
public/portfolio/c6fdcb0f67c3d2eb3769.webp
public/portfolio/c861226b2d3a087952ae-sm.webp
public/portfolio/c861226b2d3a087952ae.webp
public/portfolio/c8974ea3d3d799a69260-sm.webp
public/portfolio/c8974ea3d3d799a69260.webp
public/portfolio/c9031b5206d4c52c6d30-sm.webp
public/portfolio/c9031b5206d4c52c6d30.webp
public/portfolio/c92ff56d22716558cbe5-sm.webp
public/portfolio/c92ff56d22716558cbe5.webp
public/portfolio/ca009c60072e3e7f1b01-sm.webp
public/portfolio/ca009c60072e3e7f1b01.webp
public/portfolio/ca6d1a76c2d91cc33173-sm.webp
public/portfolio/ca6d1a76c2d91cc33173.webp
public/portfolio/cae21c5cc131edc5f251-sm.webp
public/portfolio/cae21c5cc131edc5f251.webp
public/portfolio/cb469bf74cfec37a0cbd-sm.webp
public/portfolio/cb469bf74cfec37a0cbd.webp
public/portfolio/cc1cdee45d5d8b0e8e42-sm.webp
public/portfolio/cc1cdee45d5d8b0e8e42.webp
public/portfolio/cca6b3250e36828d1267-sm.webp
public/portfolio/cca6b3250e36828d1267.webp
public/portfolio/cccb8791470e7153ecb5-sm.webp
public/portfolio/cccb8791470e7153ecb5.webp
public/portfolio/cdb6cbff15056b636f46-sm.webp
public/portfolio/cdb6cbff15056b636f46.webp
public/portfolio/cde1edd97e92ed5b3b9d-sm.webp
public/portfolio/cde1edd97e92ed5b3b9d.webp
public/portfolio/ce0345ad18c45cf18c88-sm.webp
public/portfolio/ce0345ad18c45cf18c88.webp
public/portfolio/ce1bf63a40528c3d3f46-sm.webp
public/portfolio/ce1bf63a40528c3d3f46.webp
public/portfolio/ce36108e3bc450849dd6-sm.webp
public/portfolio/ce36108e3bc450849dd6.webp
public/portfolio/ce5a5706f09fbc404d07-sm.webp
public/portfolio/ce5a5706f09fbc404d07.webp
public/portfolio/ce65df1cdf90e3654fe6-sm.webp
public/portfolio/ce65df1cdf90e3654fe6.webp
public/portfolio/ce6b1effa2860c9713d9-sm.webp
public/portfolio/ce6b1effa2860c9713d9.webp
public/portfolio/cec6ef13dd74222fab30-sm.webp
public/portfolio/cec6ef13dd74222fab30.webp
public/portfolio/cf63614aa1f9342983a9-sm.webp
public/portfolio/cf63614aa1f9342983a9.webp
public/portfolio/cfc929bd348ad2e64b29-sm.webp
public/portfolio/cfc929bd348ad2e64b29.webp
public/portfolio/cffd5c21715ad624e3ac-sm.webp
public/portfolio/cffd5c21715ad624e3ac.webp
public/portfolio/d05ff5f5c3c184ed4449-sm.webp
public/portfolio/d05ff5f5c3c184ed4449.webp
public/portfolio/d149f990225b00aa94b8-sm.webp
public/portfolio/d149f990225b00aa94b8.webp
public/portfolio/d17333d433c671853207-sm.webp
public/portfolio/d17333d433c671853207.webp
public/portfolio/d19505eb66110bd10e93-sm.webp
public/portfolio/d19505eb66110bd10e93.webp
public/portfolio/d1c8bf1bc3529cfa9db6-sm.webp
public/portfolio/d1c8bf1bc3529cfa9db6.webp
public/portfolio/d2079059f50f6d9178dd-sm.webp
public/portfolio/d2079059f50f6d9178dd.webp
public/portfolio/d3776cb8575cf8b7f3ca-sm.webp
public/portfolio/d3776cb8575cf8b7f3ca.webp
public/portfolio/d412400a8d13fa7fe245-sm.webp
public/portfolio/d412400a8d13fa7fe245.webp
public/portfolio/d45fb496c47bd98606a4-sm.webp
public/portfolio/d45fb496c47bd98606a4.webp
public/portfolio/d4d0b5efcf94872a93be-sm.webp
public/portfolio/d4d0b5efcf94872a93be.webp
public/portfolio/d51410d4ff25f840684e-sm.webp
public/portfolio/d51410d4ff25f840684e.webp
public/portfolio/d528832af1826983806d-sm.webp
public/portfolio/d528832af1826983806d.webp
public/portfolio/d5888aec554dfdd50e9d-sm.webp
public/portfolio/d5888aec554dfdd50e9d.webp
public/portfolio/d5be63ff2f3588074842-sm.webp
public/portfolio/d5be63ff2f3588074842.webp
public/portfolio/d5cd5ba5af91c656142f-sm.webp
public/portfolio/d5cd5ba5af91c656142f.webp
public/portfolio/d5ce5faacf6299e87b5f-sm.webp
public/portfolio/d5ce5faacf6299e87b5f.webp
public/portfolio/d61072cddd6f3014b017-sm.webp
public/portfolio/d61072cddd6f3014b017.webp
public/portfolio/d6a7c064fe6ade4ea686-sm.webp
public/portfolio/d6a7c064fe6ade4ea686.webp
public/portfolio/d7ce51fb05a2c6fb5c75-sm.webp
public/portfolio/d7ce51fb05a2c6fb5c75.webp
public/portfolio/d81ee68d441460de8d01-sm.webp
public/portfolio/d81ee68d441460de8d01.webp
public/portfolio/d83209c6cb6335b7f6e6-sm.webp
public/portfolio/d83209c6cb6335b7f6e6.webp
public/portfolio/d832c439aead4fe65fd4-sm.webp
public/portfolio/d832c439aead4fe65fd4.webp
public/portfolio/d8e6feaafe8065a74bc7-sm.webp
public/portfolio/d8e6feaafe8065a74bc7.webp
public/portfolio/d987244988b11932d5bd-sm.webp
public/portfolio/d987244988b11932d5bd.webp
public/portfolio/da2a48d8718528b46b03-sm.webp
public/portfolio/da2a48d8718528b46b03.webp
public/portfolio/da93ffdd1b47109539f1-sm.webp
public/portfolio/da93ffdd1b47109539f1.webp
public/portfolio/daaa43b97bbe6cb6d764-sm.webp
public/portfolio/daaa43b97bbe6cb6d764.webp
public/portfolio/daca893734f789bd1ef5-sm.webp
public/portfolio/daca893734f789bd1ef5.webp
public/portfolio/db4a8fef401ef4e37be6-sm.webp
public/portfolio/db4a8fef401ef4e37be6.webp
public/portfolio/db94edce5cfc7bc6a7ba-sm.webp
public/portfolio/db94edce5cfc7bc6a7ba.webp
public/portfolio/dc4ece7515ca8c41dee0-sm.webp
public/portfolio/dc4ece7515ca8c41dee0.webp
public/portfolio/dca40bda820b91746e84-sm.webp
public/portfolio/dca40bda820b91746e84.webp
public/portfolio/dcaa6a309e7480d72f46-sm.webp
public/portfolio/dcaa6a309e7480d72f46.webp
public/portfolio/dd3e082b1fbf77a4963c-sm.webp
public/portfolio/dd3e082b1fbf77a4963c.webp
public/portfolio/dd9574625c4c4e1faf22-sm.webp
public/portfolio/dd9574625c4c4e1faf22.webp
public/portfolio/ddbb93790bf52ff97d98-sm.webp
public/portfolio/ddbb93790bf52ff97d98.webp
public/portfolio/de05ac915fb03f4fe7a9-sm.webp
public/portfolio/de05ac915fb03f4fe7a9.webp
public/portfolio/de0cad2fd8db2cc8fe5c-sm.webp
public/portfolio/de0cad2fd8db2cc8fe5c.webp
public/portfolio/de36715e5d5d4fbf1d48-sm.webp
public/portfolio/de36715e5d5d4fbf1d48.webp
public/portfolio/e0234e964221dd9f0483-sm.webp
public/portfolio/e0234e964221dd9f0483.webp
public/portfolio/e287786c32f3ad6f2876-sm.webp
public/portfolio/e287786c32f3ad6f2876.webp
public/portfolio/e3246acc2fb80dffc246-sm.webp
public/portfolio/e3246acc2fb80dffc246.webp
public/portfolio/e371261edab112e8704d-sm.webp
public/portfolio/e371261edab112e8704d.webp
public/portfolio/e48e5a9b1ab5935f91dc-sm.webp
public/portfolio/e48e5a9b1ab5935f91dc.webp
public/portfolio/e491259974a05ecfdcd3-sm.webp
public/portfolio/e491259974a05ecfdcd3.webp
public/portfolio/e496992748770d004de9-sm.webp
public/portfolio/e496992748770d004de9.webp
public/portfolio/e49b9795e730690e4dfc-sm.webp
public/portfolio/e49b9795e730690e4dfc.webp
public/portfolio/e4a171effe2bd2ef15cf-sm.webp
public/portfolio/e4a171effe2bd2ef15cf.webp
public/portfolio/e5785e7eeec98f817cdf-sm.webp
public/portfolio/e5785e7eeec98f817cdf.webp
public/portfolio/e5c1dc7d3640a6490e17-sm.webp
public/portfolio/e5c1dc7d3640a6490e17.webp
public/portfolio/e6c8d7d1f49454930b2d-sm.webp
public/portfolio/e6c8d7d1f49454930b2d.webp
public/portfolio/e70f74fab2b9c7b7b3e9-sm.webp
public/portfolio/e70f74fab2b9c7b7b3e9.webp
public/portfolio/e8f0e307b79860a2004a-sm.webp
public/portfolio/e8f0e307b79860a2004a.webp
public/portfolio/e9146f1adb3c02fd0f92-sm.webp
public/portfolio/e9146f1adb3c02fd0f92.webp
public/portfolio/e9a57a3bf851e79f04b0-sm.webp
public/portfolio/e9a57a3bf851e79f04b0.webp
public/portfolio/e9de2acf0979254e1c4f-sm.webp
public/portfolio/e9de2acf0979254e1c4f.webp
public/portfolio/ea21da730eb3ab0e1ef1-sm.webp
public/portfolio/ea21da730eb3ab0e1ef1.webp
public/portfolio/ea6e58274a88db5ef343-sm.webp
public/portfolio/ea6e58274a88db5ef343.webp
public/portfolio/ea89ac633adf6d4bf9a4-sm.webp
public/portfolio/ea89ac633adf6d4bf9a4.webp
public/portfolio/eab56186972ea7f48ada-sm.webp
public/portfolio/eab56186972ea7f48ada.webp
public/portfolio/eab973c1f38bd02b4baf-sm.webp
public/portfolio/eab973c1f38bd02b4baf.webp
public/portfolio/eaed1875481beea19424-sm.webp
public/portfolio/eaed1875481beea19424.webp
public/portfolio/eafdb6d517b7ef7027b7-sm.webp
public/portfolio/eafdb6d517b7ef7027b7.webp
public/portfolio/ecae374ae78074b66207-sm.webp
public/portfolio/ecae374ae78074b66207.webp
public/portfolio/ed052ae9c51250f48308-sm.webp
public/portfolio/ed052ae9c51250f48308.webp
public/portfolio/ee453ca32d7344528069-sm.webp
public/portfolio/ee453ca32d7344528069.webp
public/portfolio/eebf1e9f269bd963181d-sm.webp
public/portfolio/eebf1e9f269bd963181d.webp
public/portfolio/ef97b5e01d855de89e9a-sm.webp
public/portfolio/ef97b5e01d855de89e9a.webp
public/portfolio/f026b5532f450bbe5f30-sm.webp
public/portfolio/f026b5532f450bbe5f30.webp
public/portfolio/f058a4d4475b0795da1e-sm.webp
public/portfolio/f058a4d4475b0795da1e.webp
public/portfolio/f05c1eb9065f0561476e-sm.webp
public/portfolio/f05c1eb9065f0561476e.webp
public/portfolio/f15b7574f88e17a50058-sm.webp
public/portfolio/f15b7574f88e17a50058.webp
public/portfolio/f19f3b4dd85329f36b6d-sm.webp
public/portfolio/f19f3b4dd85329f36b6d.webp
public/portfolio/f1acb1f48affc581ce50-sm.webp
public/portfolio/f1acb1f48affc581ce50.webp
public/portfolio/f1e17ac2cecfb767271e-sm.webp
public/portfolio/f1e17ac2cecfb767271e.webp
public/portfolio/f2130dd24402d49a99dd-sm.webp
public/portfolio/f2130dd24402d49a99dd.webp
public/portfolio/f27f222c96ab2d38e394-sm.webp
public/portfolio/f27f222c96ab2d38e394.webp
public/portfolio/f2eefdd0ee1d7926ecc6-sm.webp
public/portfolio/f2eefdd0ee1d7926ecc6.webp
public/portfolio/f3072dfc274a0a5eca15-sm.webp
public/portfolio/f3072dfc274a0a5eca15.webp
public/portfolio/f3a7dcaa6546dfd672e2-sm.webp
public/portfolio/f3a7dcaa6546dfd672e2.webp
public/portfolio/f3d944b32c370a85c9e0-sm.webp
public/portfolio/f3d944b32c370a85c9e0.webp
public/portfolio/f3dd5aed5db6f8d07377-sm.webp
public/portfolio/f3dd5aed5db6f8d07377.webp
public/portfolio/f43ec59b4e49282f5296-sm.webp
public/portfolio/f43ec59b4e49282f5296.webp
public/portfolio/f47157773d926f77f743-sm.webp
public/portfolio/f47157773d926f77f743.webp
public/portfolio/f4b605792e6d68734560-sm.webp
public/portfolio/f4b605792e6d68734560.webp
public/portfolio/f58eea80d65ab6093db5-sm.webp
public/portfolio/f58eea80d65ab6093db5.webp
public/portfolio/f60d9afdbfde9162afe3-sm.webp
public/portfolio/f60d9afdbfde9162afe3.webp
public/portfolio/f69a8462df41570f320a-sm.webp
public/portfolio/f69a8462df41570f320a.webp
public/portfolio/f6e1fda152aa3481a6fc-sm.webp
public/portfolio/f6e1fda152aa3481a6fc.webp
public/portfolio/f6ec1d5b077e0be9b64c-sm.webp
public/portfolio/f6ec1d5b077e0be9b64c.webp
public/portfolio/f70462b34fed61a6a7db-sm.webp
public/portfolio/f70462b34fed61a6a7db.webp
public/portfolio/f7570aee900bc4c4d865-sm.webp
public/portfolio/f7570aee900bc4c4d865.webp
public/portfolio/f7986f042513047243df-sm.webp
public/portfolio/f7986f042513047243df.webp
public/portfolio/f7f35e9bc739429857aa-sm.webp
public/portfolio/f7f35e9bc739429857aa.webp
public/portfolio/f80aedadcdf5f746c8a6-sm.webp
public/portfolio/f80aedadcdf5f746c8a6.webp
public/portfolio/f8e1774857d299df8221-sm.webp
public/portfolio/f8e1774857d299df8221.webp
public/portfolio/f91002809aac5c89d4a6-sm.webp
public/portfolio/f91002809aac5c89d4a6.webp
public/portfolio/f95e62e1de0bb4730d9e-sm.webp
public/portfolio/f95e62e1de0bb4730d9e.webp
public/portfolio/f960e5ea7ed5a04d579c-sm.webp
public/portfolio/f960e5ea7ed5a04d579c.webp
public/portfolio/fa0216625312213425b7-sm.webp
public/portfolio/fa0216625312213425b7.webp
public/portfolio/faba64d0596db23eadc9-sm.webp
public/portfolio/faba64d0596db23eadc9.webp
public/portfolio/fb57794ac483e6641db0-sm.webp
public/portfolio/fb57794ac483e6641db0.webp
public/portfolio/fb82d7b678e576cc2275-sm.webp
public/portfolio/fb82d7b678e576cc2275.webp
public/portfolio/fbd5d29538e7b459aaa6-sm.webp
public/portfolio/fbd5d29538e7b459aaa6.webp
public/portfolio/fc3b13cfca3be76334fb-sm.webp
public/portfolio/fc3b13cfca3be76334fb.webp
public/portfolio/fc9c00b643f7b1c99eee-sm.webp
public/portfolio/fc9c00b643f7b1c99eee.webp
public/portfolio/fcb5057bda7d56fbc3df-sm.webp
public/portfolio/fcb5057bda7d56fbc3df.webp
public/portfolio/fcc9dad4385b90c7fae8-sm.webp
public/portfolio/fcc9dad4385b90c7fae8.webp
public/portfolio/fcd7c999985474a2f293-sm.webp
public/portfolio/fcd7c999985474a2f293.webp
public/portfolio/fd126284f693158f0387-sm.webp
public/portfolio/fd126284f693158f0387.webp
public/portfolio/fd2b1a1aab9f3391e828-sm.webp
public/portfolio/fd2b1a1aab9f3391e828.webp
public/portfolio/fe54177e909c493949db-sm.webp
public/portfolio/fe54177e909c493949db.webp
public/portfolio/fed8ed1441c9211dcdd2-sm.webp
public/portfolio/fed8ed1441c9211dcdd2.webp
public/portfolio/ff8647c2173556bbd777-sm.webp
public/portfolio/ff8647c2173556bbd777.webp
public/portfolio/ffa6242e92f1a65f43ae-sm.webp
public/portfolio/ffa6242e92f1a65f43ae.webp
src/app/page.tsx
src/app/services/page.tsx
src/components/shared/PreparedImage.tsx
src/lib/optimized-media.ts
src/lib/portfolio-media.ts
src/lib/project-portfolio.ts
tests/media-consultation.mjs
tests/project-directory.mjs
tests/public-domain.mjs
```
</details>

2026-12-21 Dell G15 Linux post-release verification for main 5d0abd3063601ee04f683d817a431e36d57243f4. Both axisherophone-8572 deployments succeeded, axis-design-studio J9gFAAeUuw18VTR9ojbikvDBLRgp and site-cloudflare Dve7tXiSmQJLFssepa2Xi8NqRKXe. Verified 94 distinct live sitemap titles, canonical links, H1, JSON-LD, 616 distinct CDN photo keys, representative redirects and served gallery sources. Live in-app browser showed muted hero playback at 1366x768 and 390x844 within 970 and 538 ms respectively in single cache-eligible observations. Offer played muted on arrival and the hero paused offscreen. No physical Saudi device measurements. Only docs/WORK_LOG.md changed in this local follow-up.

## 2026-12-21 | Dell G15 Linux | Direct image delivery and recliner

Saved the single recliner through the signed-in products editor at SAR 2000. The two retired slugs remain in the CMS and are excluded from public lists, detail pages and sitemap. Cloudinary prepared 237 WebP outputs from 96 legacy images for R2. Largest versions total 12,408,264 bytes vs 39,188,008 source bytes. Two obsolete hero settings references returned 404 and are unused. Disabled Next image optimization and retired direct upload. Ancillary admin forms now use the prepared-image workflow. Their writes remain subject to existing Firestore restrictions and were not verified live. No permissions changed.

Typecheck and production build passed. ESLint had one unused import warning. 14 catalog/domain/directory and 91 media tests passed, one skipped. Local crawl checked 93 unique pages, 66 rooms and two retired 404s. Tested the product save and verified CDN photo selection at desktop and mobile widths. Deployment pending.

Changed paths

```
docs/WORK_LOG.md
next.config.ts
src/app/admin/clients/page.tsx
src/app/admin/hero-video/page.tsx
src/app/admin/products/page.tsx
src/app/admin/projects/page.tsx
src/app/admin/service-types/page.tsx
src/app/admin/settings/page.tsx
src/app/admin/team/page.tsx
src/app/api/r2/upload/route.ts
src/app/products/page.tsx
src/app/saudi-arabia/page.tsx
src/app/sitemap.ts
src/components/Map.tsx
src/components/admin/MapImagesManager.tsx
src/components/home/ClientsFloatingGrid.tsx
src/components/home/OffersSection.tsx
src/components/home/ProductsGrid.tsx
src/components/home/TeamSection.tsx
src/components/projects/ImageMagnifier.tsx
src/components/shared/Navbar.tsx
src/components/shared/PreparedImage.tsx
src/lib/firestore/products.ts
src/lib/image-delivery.ts
src/lib/legacy-images.json
src/lib/media/engine.ts
src/lib/media/types.ts
src/lib/product-visibility.ts
src/lib/site-seo.ts
src/lib/use-site-image.ts
tests/catalog-search.mjs
tests/media-backend-input.mjs
```

## 2026-12-21 | Dell G15 Linux | Recliner model selection

Verified direct delivery release ae4df827fb0e10e278081133c223b93f089190eb on both axisherophone-8572 Vercel projects (EYhNc3tQLb4yiFi7zJ7hCwWay3G2 and ETK1jFgh3SfvPsNowv5ymmCjqpKX). Production returned 93 distinct canonical pages, none linked to the Vercel image transformer. A historical optimizer URL remained a cache HIT. Both retired detail pages returned 404. Verified muted hero playback in desktop and mobile viewports.

Owner superseded SAR 2000 with SAR 1600 manual, 1900 electric and 2200 massage. The CMS controls the manual price. Model increments are SAR 300 and 600. Three optional accessories cost SAR 100 each. Packaging and shipping excluded. Presets replace selections, individual toggles remain available, and the inquiry link reflects the selected model and total. One CMS item and a diagram button bound to the verified image URL.

Production build, typecheck, lint, 15 catalog/domain/directory tests including all 24 combinations, and 91 media checks passed. One optional workerd test skipped. No Firestore permission changes. No WhatsApp message sent.

Changed paths

```
src/app/products/[slug]/page.tsx
src/components/home/ProductsGrid.tsx
src/components/projects/ProjectGalleryLightbox.tsx
src/components/shared/CatalogSchema.tsx
src/components/shared/ReclinerOptions.tsx
src/lib/gallery-descriptions.ts
src/lib/recliner.ts
tests/catalog-search.mjs
```

Saved all 11 images (55 prepared outputs) in the existing product, diagram second. Verified via the signed-in editor, readback and local detail. Desktop selection of electric and phone accessories gave SAR 2100 including both named accessories in the unsent WhatsApp link. Initial mobile review found a floating social rail overlapping the leftmost model. Scoped the in-flow layout to this configurator below 1200 px in src/app/globals.css and src/components/shared/SocialSidebar.tsx.

## 2026-12-21 | Dell G15 Linux | Visual recliner options

Previous release 9e4877a71a427e82d7c34781eab208615c00a0d7 verified on axis-design-studio 95bcUdYfNgDTWG2zTMsbnFZo2hmV and site-cloudflare 6E2Khgk9CW1VUxbmmegQCuRhN32s. Verified production offers, 11 album photos, all 55 CDN variant lengths, and the single catalog card on home and products.

The new preview uses the reviewed beige photo only while its asset is still present in this product. Model illustrations and approximate SVG accessories share the existing price and WhatsApp selection state. The album retains every original photo. Tested 1280 and 390 px views, sticky placement, enlarged view and Escape, phone plus USB, lamp alone and reset. Local offer and gallery audit passed. Typecheck, changed-file lint, production build, 15 catalog/domain/directory tests and 91 media checks passed, one optional workerd test skipped.

Changed paths in this release
- src/app/globals.css
- src/components/projects/ProjectGalleryLightbox.tsx
- src/components/shared/ReclinerOptions.tsx
- src/components/shared/ReclinerPreview.tsx
- docs/WORK_LOG.md

2026-12-21 Dell G15 Linux post-release confirmation for 7e88b02bd81d5eb49ca32cc9f30dfd42cf7628cb. Both axisherophone-8572 deployments passed (axis-design-studio GV6xHDvmNXyCXpru2RS42YhA8jHC, site-cloudflare BkuhZd77GBPYGWNeAmG8Ayh4Zfkt). Verified published 390px electric plus phone and USB SAR 2100 and 1280px massage plus all extras SAR 2500, matching inquiry URLs, gallery, schema and catalog.

## 2026-12-21 | Dell G15 Linux | Recliner price clarity and special requests

Owner requested a prominent price and separately quoted custom extras. Larger model prices, a live total on the chair preview and a line-by-line summary use the same base and selected accessories. A 200-character optional note is carried in the WhatsApp draft without changing the numeric total. No message is sent by the site.

Typecheck, changed-file lint, production build, 16 catalog/domain/directory tests, 91 media tests passed, optional workerd test skipped. Checked 320, 390 and 1280 px layouts, the 11 CDN images, three SAR offers and a custom side pocket entered then removed. Electric with phone holder and USB remained SAR 2100. No live inquiry sent.

Files: src/app/products/[slug]/page.tsx, src/components/home/ProductsGrid.tsx, src/components/projects/ProjectGalleryLightbox.tsx, src/components/shared/ReclinerOptions.tsx, src/components/shared/ReclinerPreview.tsx, src/lib/recliner.ts, tests/catalog-search.mjs, docs/WORK_LOG.md.

2026-12-21 Dell G15 Linux | Marketing site 70288f60ceaf92fa5215e857b425d58cee874809 deployed successfully on both axisherophone-8572 projects. Live preview and breakdown both displayed 2100 SAR for electric with holder and USB. Custom request was present separately in the unsent WhatsApp inquiry. Massage with three accessories showed 2500 SAR. No CMS, credential or permission changes.

## 2026-12-21 | Dell G15 Linux | Electric footrest motion

Selecting the electric model extends the illustrated carriage, hinged supports and upholstered leg rest on the reviewed beige frame. Inline and enlarged controls share the same position target, support direction changes and respect reduced motion. Switching to another model retracts it. No upload, CMS, price or permissions change.

Verified local desktop and mobile extension, interrupted closing, full closure in the enlarged dialog, manual return and price. Local catalog audit returned 11 accessible album images and all three offers. Typecheck, changed-file lint, production build, 16 catalog/domain/directory tests and 91 media tests passed. Optional workerd integration skipped.

Files: src/components/shared/ReclinerPreview.tsx, src/components/shared/PoweredFootrest.tsx, docs/WORK_LOG.md.

2026-12-21 Dell G15 Linux | Marketing website 2c695cbb5102bcf22310892251a11761cdf2b2fb deployed to both Vercel projects. Confirmed electric selection, animated extension, fold and reopen on the public product at SAR 1900. No data or permission changes.

## 2026-12-21 | Dell G15 Linux | Massage model is powered

Unified the powered footrest state, controls and model description for electric and massage. Verified on the previous public page that massage lacked the footrest. Local 1280+ and 390px browser checks confirmed unchanged extended geometry from electric to massage, all three accessories retained at SAR 2500, fold control, manual reset and direct manual-to-massage extension. Production build, types, changed-file lint, catalog audit, 16 catalog/domain/directory and 91 media tests passed with one optional skip. Cover and public catalog layout unchanged.

Files: src/components/shared/ReclinerPreview.tsx, src/components/shared/ReclinerOptions.tsx, docs/WORK_LOG.md.

2026-12-21 Dell G15 Linux | SiteCLOUDFLARE 0bf9e9585b4cef4ffde0b00789cb681ddcc878e4 deployed to both Vercel projects. Verified live electric to massage with all extras retained and unchanged extended footrest geometry at SAR 2500. Three unpublished catalog proposals tested locally at .expo/portfolio-private/legacy/ideas/index.html on desktop and mobile. Await owner choice before changing the green cover or catalog layout.

## 2026-12-21 | Dell G15 Linux | Brown recliner showcase

Owner chose the first split layout with the warm brown cover. Selected the existing ready brown asset via authenticated product admin, retained all 11 images including green and kept dimensions second. The home and catalog use the current CMS cover plus reviewed responsive thumbnails. The configurator keeps its calibrated beige photo. Existing multi-product pagination remains unchanged.

Desktop and 390px manual checks verified thumbnail switching, CTA navigation and the three model prices. Removed homepage floating rail interference while the mobile showcase is in view. Catalog share image is brown. Production build, changed-file lint, typecheck, 16 catalog/domain/directory tests and 91 media tests passed, one optional workerd integration skipped. No new media processing.

Paths: src/app/globals.css, src/app/products/page.tsx, src/components/home/ProductsGrid.tsx, src/components/home/ReclinerShowcase.tsx, docs/WORK_LOG.md.

2026-12-21 | Saudi atlas. Updated existing Riyadh and added Jeddah, Khobar and Makkah in the website Firestore map using the owner console. Preserved Alexandria and Medina. Verified four Axis Design Studio records with Saudi WhatsApp overrides after reload. No agent links or names. Public Jeddah pin originally selected Makkah. Separate tap targets from location dots, respect supplied coordinates and provide direct Saudi WhatsApp contact. Local Next desktop and 390px browser clicks selected all four correct cities. Back navigation worked and WhatsApp opened the intended number without sending a message. Development console showed a Firebase permission warning while the map was functional. No changes to security rules.
