# Release candidate launch gates
See P0_P8_UPGRADE.md for the latest software implementation matrix. RELEASE_CANDIDATE.md and MARKET_LAUNCH.md are historical planning references.

## Local engineering gate
- [x] Existing stack and core workflows preserved; explicit demo vs signed-in fail-closed state.
- [x] Typed AI proposal with review and conversational refinement, preserved facts and controls.
- [x] Premium responsive editor, 18 curated category presets using four base layouts, café sample, logo, social links, visibility and localized storefront labels.
- [x] Private media / public approved snapshots, optimistic revision, SQL ownership, branding entitlement and downgrade tests.
- [x] Real event-count analytics with period controls, no fabricated activity.
- [x] Razorpay test-only signatures, replay fixture, conservative checkout reservation and cancellation status.
- [x] Auth gates, recent deletion sign-in, RLS, admin moderation audit, bounded inputs and controlled errors.
- [x] Local dependency install, typecheck, unit tests, PGlite SQL suite, production build, Chromium browser suite, npm production dependency audit (see current VERIFICATION.md).

## Absolute launch gates, not completed by code upload
- [ ] Verify dedicated hosted Supabase with all four migrations, SQL preflight, two-tenant Auth/RLS/Storage, password reset and production SMTP.
- [ ] Real Groq audio → actual transcript → proposal → follow-up → publish, regional accuracy and quota/latency.
- [ ] Actual sandbox Razorpay lifecycle, test reconciling failed/ambiguous checkout, cancellation and renewal; separately approve any live payments.
- [ ] Production monitoring, backup restore, measured cost/load, security/accessibility/legal review; suitable commercial Vercel/provider plans.
- [ ] Founder pilot with consenting merchants and actual willingness-to-pay, support and incident operations.
- [ ] Decide later scope: per-shop domains, team/multiple shops, full workspace translations, image recognition, advanced analytics, invoice/archive.

No production launch certificate, paid charges, or claim of actual sales.
