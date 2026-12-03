# Website work log

## 2026-12-03 — Dell G15 Linux — Google authentication bootstrap approved

Owner approved enabling Google login and reviewed owner-only content publication for verified IAM owner nawareslam330@gmail.com on existing Firebase project axis-design-studio (35214129698), separate from the employee application. This commit prepares ONLY Google provider configuration with explicit production/local redirect origins. Existing public website source, media and Firestore rules are unchanged. Before setup: project ACTIVE and owner IAM verified, but Auth configuration endpoints return CONFIGURATION_NOT_FOUND/404 and candidate admin sign-in visibly reports missing setup. Expected after applying this exact config: Google provider available; Firestore writes remain denied until separately tested owner rules are released.

Changed paths: firebase.auth.json; docs/WORK_LOG.md. JSON parsing passed and exact known project/email/origins reviewed. No Auth deployment has occurred at preparation time. No credential or token is included. Current media pipeline remains a separate uncommitted candidate and is NOT published by this commit. Release operator must record actual Auth result and independently verify provider/allowed domains before claiming success.

Device authentication was verified against GitHub SSH fingerprint SHA256:MoSgDbQPLBLwZGjJYf7Y+t1xY3SnF793CmasctUelfo (Dell G15 Linux). Auth deployment is the only intended external change; enabling sign-in does not grant CMS write access.

Follow-up: applying 1459e32 returned HTTP400 INVALID_OAUTH_CLIENT_REDIRECT_URI; no successful Auth activation claimed. Narrowed provider bootstrap redirects to the two known HTTPS production URLs. Local authorized domains will be verified separately after provisioning. This removes optional development redirects; CMS access scope is unchanged.

Auth follow-up: source afa1b88 deployed successfully using Firebase CLI15.18.0; independent Admin API read returned Google provider enabled=true and exact authorized domains axis-design-studio.firebaseapp.com, axis-design-studio.web.app, site-cloudflare.vercel.app. No rules/CMS writes changed. Add only documented http://localhost for local owner-flow verification; omit raw 127.0.0.1 from provisioning after previous redirect rejection. Runtime media remains unpublished.
