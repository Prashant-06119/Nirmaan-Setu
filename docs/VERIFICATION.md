# Verification report — 28 December 2026

## Executed on local project
- TypeScript: passed.
- Next.js production build: passed, including the new media endpoints.
- Node unit tests: **16/16 passed**, covering schemas, unsafe images, duplicate IDs, price and required-business validation, safe slugs, WhatsApp links, deterministic AI patch fixture behavior (preservation, unknown/conflicting edits, no image injection), context minimization, locale labels and webhook signatures. AI fixture tests are contract tests, NOT actual inference.
- PostgreSQL-compatible PGlite smoke: **both SQL migrations passed**. Tests use synthetic Supabase Auth and Storage metadata schemas; checked RLS/service privileges, cross-tenant denial, separate public snapshot, free product limits, old monthly credit and new global/burst reservations, billing event idempotency, media ownership and storage metadata access, optimistic revision conflicts, audit entries, distributed analytics rate limits, invalid product events and unpublish.
- Playwright: **8/8 passed** in Chromium, including marketing/product search/dialog, local editing, undo/redo, draft/version persistence, QR/download, catalogue CRUD, unavailable-AI and publish guards, mobile horizontal overflow, recording consent, simulated microphone device capture/playback, unauthorized API/media requests, Hindi preview label, featured toggle, corrupt-upload rejection, valid PNG local compression/upload and printable QR poster download. Initially one newly added browser test failed due to corrupt PNG fixture; replaced it with a generated valid fixture and explicitly verified corrupt rejection. Full rerun passed.
- npm production dependency audit: **0 reported vulnerabilities** at test time; not a full application security assessment.
- Screenshots refreshed from the latest local tests; demo content is explicitly labelled.

## External integration status
**Not run:** Supabase hosted authentication, database RPCs, Storage upload/signed URLs, real LLM and STT calls, cloud publication/analytics, real Google auth and reset email, Razorpay sandbox checkout/webhook/cancellation, physical microphone hardware, load and Lighthouse, WCAG audit. The opt-in real acceptance script was added and type checked, but not executed. The Supabase organization refused new free project creation after reaching its active-project limit, and founder directed us to keep Yuktam untouched. Groq console requires sign-in, no key supplied. No billing activated and no external deployment.

## Remaining commercial issues
- Real provider correctness, latency, regional-language and noise tests before launch.
- Product photo lifecycle/reclamation; storage metadata test is not actual hosted Storage. Export contains business JSON and image references, not an image archive.
- Larger catalogue changes use up to 40 context candidates to control tokens; results need human review. Other regional languages besides Hindi/Kannada/Hinglish/English fall back to English UI chrome.
- Current platform limit is one storefront per owner, with four reusable visual layouts. No arbitrary AI-generated executable website code. Custom domains, advanced analytics, logo/social integration, visibility controls, image understanding, detailed payment history and priority support are not delivered.
- Razorpay test-mode only. Payment reconciliation and retries must be verified; no live billing/paid access promised.
- More extensive hardening remains: trusted-proxy filtering, upload-duration confirmation for compressed files, media/throttle retention cleanup, comprehensive rate limits, accessibility, email service, legal/privacy review, provider terms, backups and monitoring. Do not advertise production readiness.
