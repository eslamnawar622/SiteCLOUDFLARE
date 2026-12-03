# Owner publication rules prototype review

Status: revised prototype, awaiting real-emulator results and independent review. No live rules or customer data were changed by this author.

## Identity and access

Only a nonempty Firebase UID with exact email `nawareslam330@gmail.com`, verified email and Google sign-in provider may create/update approved marketing content. Password sessions and arbitrary admin/role claims do not authorize writes. Allowed paths are projects, products, offers, appSettings and the private currentOfferPublication pointer. Hard deletes, private leads, role/user documents, other collections and every nested path remain denied.

Existing public portfolio collection reads, approved individual settings reads and content/map get remain unchanged. Settings listing remains denied; the pointer is owner-get-only. Existing featured, slug, ordering/pagination and current/archived-offer public queries retain their grants.

## Resulting document schema

Required fields, text/list bounds, number/enum types, immutable creation timestamps and affected-field allowlists apply to both create and update. Unchanged unmodeled legacy fields may survive; they cannot be introduced, modified or removed. Ownership/role fields remain forbidden. Existing old media URLs/keys can be preserved; new root URLs/keys must use the fixed public R2 host and prepared media/v1 namespace.

Read-only inspection found project galleries of 6, 6, 6 and 41 images and product galleries of 3 and 6. Resulting galleries allow 64 URL/key entries, preserving the 41-photo project. New prepared gallery metadata allows 20 entries; each entry is a serialized string bounded to 12000 characters. The owner UI must check these limits before uploads. These are document schema limits, not storage quotas.

URL/key list validation removes retained old entries, joins only new entries with a separator, checks split(join(list)) equals the original list, and matches an anchored repeated fixed-path regex. Round-trip equality rejects delimiter injection and coercion of nonstring entries. The repeated regex checks every new URL/key while keeping evaluation cost bounded. Emulator tests include malicious separator input and wrong element types.

## Explicit serialized metadata boundary

New wire fields are `galleryMediaJson` (list of up to 20 strings) and single strings `logoMediaJson`, `heroDesktopMediaJson`, `heroMobileMediaJson`, `imageMediaJson`, `videoMediaJson`, each at most 12000 characters. A single clear uses the JSON string `null`; a gallery clear uses an empty list. New nested media DTO fields are denied. Hero buttons follow the same explicit opaque boundary: new `heroButtonsJson` is a string bounded to 30000 characters, and legacy nested `heroButtons` may only remain unchanged. The runtime codec validates at most eight exact-schema buttons and safe hrefs. Rules do not parse button JSON or attest the button count/hrefs inside the string; bounded malformed JSON is accepted by rules and must fail closed at decode. Existing nested fields may remain unchanged while a JSON field is introduced; JSON takes precedence in runtime adapters.

Rules do not parse or attest JSON syntax, nested field types, origin/asset consistency inside serialized metadata, pixel dimensions, hashes, roles or actual bytes. The new representation deliberately moves full nested validation to the application's strict encode/decode boundary. The backend implementation additionally limits aggregate UTF-8 bytes and strictly validates each decoded manifest. Invalid serialized metadata must not fall back to an old nested DTO; the separately validated root URL remains available to preserve existing public media display.

This is an explicit trust boundary, not deep JSON validation by Firestore. A malicious authorized owner could write bounded malformed strings directly; the runtime must reject them. A regression test intentionally demonstrates that a bounded non-JSON string is accepted by rules. It must not be described as a rules rejection or a private-R2 readiness guarantee. Exact verified-owner authorization and unrelated-path denial remain the security boundary. Server pipeline plus trusted owner UI establish job readiness; rules cannot prove object existence or content quality.

## Atomic offers

The pointer is exactly `{offerId: string|null, revision: int}` with monotonically incrementing revision. A non-null target must be current and not soft deleted in the after-state. Moving the pointer away requires the former target after-state to be archived. Newly current/restored offers require matching pointer publication. Archiving current content must move the pointer. Soft deletion stays archived, retains URLs and cannot be undone through these rules.

An existing current offer may receive copy edits before pointer bootstrap. Rules cannot query every legacy offer to prove global uniqueness; trusted transaction preflight must reject ambiguous initial current state. Project/product expected-base protection is a client-transaction property, not an extra identity grant. Pointer checks use only old/new target documents and the pointer, with no unbounded lookups; emulator replacement/rollback tests must verify access-call budgets.

## Verification and history

The first real parent-owned emulator run passed 11/18 tests and failed seven positive workflows at the 1000-expression ceiling. Negative cases that failed at the same ceiling did not prove their intended validators ran. A subsequent 64-level ternary attempt failed compilation for expression complexity. Both versions are rejected. Current rules use constant-expression joined fixed-path URL/key validation and explicit per-item serialized string type/size checks. Small scalar bounds use anchored all-character regex checks; nonstrings fail closed. Bounds above 1000 characters use direct type/size checks. Repeated optional-regex bounds were rejected after actual emulator execution-time failures, so no large metadata regex remains. Supporting 20 photos remains a required positive test; reducing that silently is not permitted.

The actual SDK suite is `tests/media-firestore-rules.mjs`, requires FIRESTORE_EMULATOR_HOST and uses only fixed project demo-axis-owner-media. Security-disabled writes seed isolated emulator fixtures only. JavaScript syntax passes; current Firestore syntax and behavior need the parent-owned protected emulator run:

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:8089 node --test --test-concurrency=1 tests/media-firestore-rules.mjs
```

Coverage includes positive owner writes, anonymous/wrong-email/unverified/password/admin-claim denial, required-field deletion, type/field pollution, serialized bounds, new nested DTO denial, public reads, private/hard-delete denial, 20 prepared photos, 41 legacy photos, unchanged legacy nested data, and actual atomic offer pointer replacement/rollback/archive/restore/soft deletion. Runtime codec tests must independently verify nested manifests and malformed JSON rejection.

Before deployment: all emulator cases green, independent review of exact identity/public-read preservation and serialized trust boundary, runtime codec tests green, and manual Google login plus upload/save/replace workflows. Existing live deny-all-write rules are the rollback baseline. The rules author has not run the emulator or deployed anything.

Subsequent real emulator iterations improved to 16/18 then 17/18, but expanded full-settings and 20-product tests exposed additional evaluation cost. Those intermediate versions are rejected; the current small-scalar-regex, cached gallery retrieval and inline metadata-size correction still requires a fresh parent-owned run. Boundary tests now include 20 strings of exactly 12000 characters, 12001-character rejection, Unicode/newline title limits, nonstring scalar/button fields and delimiter injection.

Full settings with eight nested button maps still exceeded the 1000-expression budget after scalar/helper optimizations; zero-button diagnostic payloads passed. The reviewed technical decision moved button metadata to the bounded serialized heroButtonsJson boundary with strict central runtime decoding. Current final default fixture retains all eight buttons, serialized; no photo allowance, root media restriction or owner identity was reduced. This candidate requires a fresh full emulator run and independent hash review.

## Final real-emulator gate — 2026-12-03

At review observation time **2026-12-03 15:41:35 UTC**, the parent-owned protected Firestore emulator log records **18/18 tests passing**, zero failures, total suite duration **3518.216577 ms**, using the default eight serialized hero buttons. This includes full appSettings create/update, 20 prepared-image projects and products, 20 serialized metadata entries of exactly 12000 characters, legacy 41-photo append, identity/schema negatives, and atomic pointer lifecycle/rollback cases. Exact runtime and terminal timing are recorded in canonical `.expo/marketing-media-qa-20261203/rules-tests.log`; this success supersedes the rejected intermediate candidates above. The rules and emulator tests are frozen for independent exact-hash review.

Remaining gates: strict runtime media/button codec tests, independent review of the exact frozen rules hash and explicit serialized trust boundary, and actual owner Google-session media save/manual checks. The emulator result does not attest private-R2 job readiness or deeply validate JSON in Firestore. No live write grant or deployment has been performed by the rules author. Parent owns any subsequent approved deployment and rollback baseline.

## Production-shape regression and correction — 2026-12-03

The earlier 18/18 candidate (rules SHA256 `8e52366cf37bfe6b7bd656c7a0a04a05c597dd0feccf028e393fbd03b0c84ed1`, parent release `a37226b`) subsequently failed the actual manual section-font save with insufficient permissions. Its earlier full-settings test emphasized newly prepared roots and did not cover the actual all-legacy public settings shape. Parent confirmed the deployed rules matched the tested hash, so this was a coverage gap, not a different deployed policy. The earlier passing emulator suite was insufficient to establish production usability.

A schema-only anonymized regression was added: 36 fields, Arabic text, nine numeric controls, ten legacy URL/key values and two unchanged nested buttons. No actual business content was copied into tests. Its first label/title font save to 20/54 reproduced the 1000-expression ceiling: the expanded baseline suite passed 18/19, with the new case failing.

Correction changes only evaluation order for the ten settings root fields. Each checks exact same-field equality first using a conditional: an unchanged legacy value receives its original string/length validation without trying the prepared-path regex; a changed value must be empty or match the original strict prepared R2 pattern. This preserves accepted/rejected values, exact owner checks, scope, schemas and original bounds. It also avoids applying the complete legacy branch to newly prepared roots. No cross-slot legacy reuse is authorized.

At observation **2026-12-03 15:51:09 UTC**, the parent-owned protected real emulator log records **19/19 passing**, zero failures, duration **4657.567763 ms**. New cases include the all-legacy font save, one prepared hero replacement among remaining legacy roots, another font save after that replacement, and foreign/cross-slot root rejection. Existing full prepared-settings create/update, twenty-photo project/product and all prior identity/schema/atomicity tests remain passing. Frozen corrected rules SHA256: `b23fdb11ec2c7330760eaf40594b40f84e90ee3623c4fbe38dfe0dc10168c3c8`.

This corrected candidate awaits fresh bounded independent review and parent-controlled deployment/readback, followed by the actual owner manual section save. Previous live release a37226b did not pass that manual gate. The rules author made no live changes.

## Additional full-offer schema coverage — pending emulator run

One synthetic regression fixture now models the public current-offer schema: 23 fields, Arabic copy, eight legacy image/video/poster URL/key values, recognized badge/layout enums and numbers, immutable historical startDate, and unchanged statistics containing six history rows. Production IDs, text, media URLs and counters are not copied into tests. No real current offer is changed by this test.

The actual emulator test updates the complete UI content/layout payload with a new prepared video JSON reference and new video/poster roots while retaining the legacy image and statistics. It covers both absent and existing publication pointers, denies statistics mutation, verifies failed replacement rolls back the new document/pointer, then atomically archives the old full-schema offer and publishes a fully prepared new image/video payload with revision increment. This extends the prior compact offer fixtures; it has not yet been run by the rules author. Rules remain unchanged at b23fdb11ec2c7330760eaf40594b40f84e90ee3623c4fbe38dfe0dc10168c3c8. Parent owns the protected emulator lifecycle.

Final full-offer verification: actual-schema atomic full create exceeded1000 expressions before the offer-only inline evaluation optimization; final real emulator20/20PASS. Independent exact-diff review passed for SHA256928fb5617280abb0820e6106b94f69994864c153f132adf9beeabcf97d985561; all other functions/permission clauses are byte-identical to b23 baseline. No authorization or schema relaxation. Quantitative performance and scheduled caller remain outside this rules result.
