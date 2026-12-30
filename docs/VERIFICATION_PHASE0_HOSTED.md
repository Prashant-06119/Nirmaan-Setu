# Verification — NirmaanSetu 1.0.0-rc.1 (30 December 2026)

Executed against the extracted user's Phase 1 patch, upgraded in place, no external secrets. Node 24.24.0, locked dependencies, Next.js 16.5.3. No hosted database mutated or production deployment performed.

| Gate | Actual result |
|---|---|
| npm ci | Passed (initial offline cache miss, online registry retry installed 77 packages). |
| npm run typecheck | Passed on final source. |
| npm test | 24/24 passed. |
| npm run test:db | Passed all three migrations, plus the read-only preflight query. |
| npm run build | Passed on final source (Next.js/Turbopack production). |
| CHROMIUM_PATH=/tmp/chromium npm run e2e | 9/9 passed on final production build (19.5 s). |
| npm audit --omit=dev --audit-level=high | 0 vulnerabilities reported at test time, not a complete application security assessment. |

## Tested behavior
- Unit: schema, URL/image validation, duplicate product IDs, prices, required details, canonical origin, safe WhatsApp links, deterministic review changes, bounded follow-up history, AI patch fixtures and protected fields, all supported storefront labels, billing signature and URL/lifecycle policy, recent authentication claims. AI fixtures validate the contract, not live inference.
- PGlite PostgreSQL-compatible schema smoke: three migrations, RLS, service-only RPCs, separate draft/public versions, stale revision, owner media path/metadata, plan and burst/global quota, event throttle and id handling, billing webhook idempotency, logo ownership, hidden products absent from public JSON, Business-plan attribution entitlement/downgrade, 7-day period counts, unauthorized access and SQL preflight. Synthetic Auth/Storage metadata only, **not hosted Supabase**. Initial minute-window test crossed a real minute boundary; test now runs in a transaction. Preflight must be executed as SQL Editor's admin role, so the local fixture was corrected to use the owner role, not service role.
- Real Chromium browser: public demo marketing/search/product detail; local draft, save/reload/history/undo/redo; catalogue CRUD, unavailable-AI and publish guards; mobile viewport and consent; synthetic-device recording and playback; unauthorized APIs/media; corrupt PNG rejection, valid image compression, QR and printable poster; café sample, preset, social profile, logo, hidden products, local persistence. No real microphone hardware/audio inference. Default browser CDN was unavailable; a temporary npm-packaged Chromium binary was used in the test environment without modifying project dependencies.
- Fresh screenshots: docs/screenshots/marketing.png, workspace.png, mobile.png and cafe-editor.png. The owner and businesses are illustrative demo data.
- GitHub CI steps defined but not newly pushed or run remotely. No staging/prod deployment.

## Not verified / remaining
Actual Groq generation and Whisper transcription, Supabase Auth/Storage/schema/RLS on the intended hosted project, cloud publishing and analytics, real signup/SMTP/OAuth, physical microphone/camera QR scan, Razorpay sandbox transaction/webhook/cancel/renewal, production load/monitoring/restore, full accessibility, native translation quality, formal security and legal review, real pilot/market validation. Only the unrelated Yuktam project was visible in Supabase connector on this turn; no access to intended NirmaanSetu project or its keys. Do not treat health configuration flags as inference or payment proof.

Per-shop custom domain routing/verification, team and multi-shop accounts, payment archive/invoices, deeper analytics, full owner-workspace localization and image understanding are not delivered; the market launch plan explicitly defers these. The RC contains actual code in all eight workstreams with external release gates outstanding. No live payments enabled, no paid services enabled, no marketing claims of complete production readiness.
## Additional Phase 0 smoke — 30 December 2026

- Two synthetic Groq generation calls and one synthetic speech call ran through `lib/ai.ts`. The targeted generation added Espresso at 100 rupees; the broader cafe request was interpreted as a product. The synthetic speech was transcribed as expected. These are limited provider smokes, not end-to-end or regional accuracy validation.
- A read-only Auth settings probe on the configured Supabase endpoint returned HTTP 200. Publishable-key HEAD probes with limit=0 for `ai_credits` and `media_assets` returned HTTP 404; this does not establish whether the tables exist or verify RLS. No hosted database writes or migration were performed. The configured dashboard project is labelled production.
- Phase 0 remains incomplete: hosted schema, Auth, RLS, Storage, and the full acceptance flow still need validation on a dedicated test project.

## Dedicated Phase 0 live acceptance — 30 December 2026
This supersedes the incomplete status in the preceding smoke note. On a dedicated test project, the three migration scripts were run in SQL Editor (not recorded as CLI migrations). Structural preflight returned 23/23 true.

- The synthetic live acceptance passed real speech transcription, transcript-to-store generation, a factual-price follow-up, and a real AI edit. Speech accuracy was not benchmarked.
- It passed private draft and public publish, actual Storage, cross-tenant denial, analytics, and unpublish access revocation.
- The script returned to the prompt without a cleanup error; two synthetic delete-account requests returned HTTP 200. Independent cleanup verification is pending.
- This was a test-project acceptance, not a production deployment or proof of production readiness. Live payments, email delivery, and regional speech accuracy remain unverified.