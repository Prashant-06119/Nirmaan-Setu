# Verification — NirmaanSetu 1.0.0-rc.3, 30 December 2026

| Gate | Result |
|---|---|
| TypeScript typecheck | PASS |
| Unit and provider tests | 35/35 PASS (29 + 6) |
| Local PostgreSQL smoke (PGlite) | PASS: all five migrations, preflight, previous features and new platform checks |
| Next.js production build | PASS |
| Chromium E2E | 14/14 full suite PASS, plus 1/1 new endpoint guard test PASS |

The browser runs use demo/local data and a synthetic microphone. Local PostgreSQL represents hosted Auth and Storage using metadata stand-ins, not real cloud accounts. New checks cover primary-store compatibility, per-site versions/analytics/history, owner-only domain claims, public host resolution only when verified and published, job idempotency and expiry, and protected job/domain APIs. Existing tests retain the design studio, café preset, QR/download, consent, responsive layout, safe export, AI error handling and catalogue flow.

Historical actual Groq transcription, generation, follow-up, edit, hosted authentication, Storage and publication tests on a separate test project are documented in VERIFICATION_PHASE0_HOSTED.md. That evidence applies to the earlier branch only. RC.3 real hosted tests have NOT been executed here: the connected Supabase organization exposes the unrelated Yuktam project, not the NirmaanSetu project used by Vercel. Yuktam was not modified. No current Groq requests, paid flows, or domain purchases were made. The extended opt-in live harness covers live transcription, generation, edit, multi-store scoping, background proposal, publication, enquiries, media, analytics, isolation and synthetic data cleanup—run it only with approved dedicated credentials.

See PLATFORM_RC3.md and OPERATIONS.md for limitations and deployment gates. Prior RC verification remains in VERIFICATION_RC2.md and VERIFICATION_RC1.md. Screenshots are resized documentation captures, not evidence of hosted inference.
