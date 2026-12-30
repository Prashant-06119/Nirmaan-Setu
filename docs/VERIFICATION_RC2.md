# Verification — NirmaanSetu 1.0.0-rc.2, 30 December 2026

Tested existing RC source upgraded in place with no external credentials. Node 24.24.0, Next.js 16.5.3. The original RC.1 verification is retained in VERIFICATION_RC1.md.

| Gate | Result |
|---|---|
| npm run typecheck | PASS |
| npm test | 28/28 PASS |
| npm run test:db | PASS: all four migrations, read-only SQL preflight and advanced tests |
| npm run build | PASS: production Turbopack build |
| CHROMIUM_PATH=/tmp/chromium npm run e2e | 12/12 PASS on production build (17.3 seconds) |
| npm audit --omit=dev --audit-level=high | 0 vulnerabilities reported at test time; not a security certification |

The pre-existing locked dependencies had been installed on this workspace; package version only was changed for RC.2. Browser test uses a temporary separately installed Chromium binary, synthetic microphone and demo/local edits, not actual speech inference or hosted cloud workflows. First new design test timed out after switching to mobile because the sidebar was closed; corrected test opens the real menu before selecting Design Studio. Final whole suite passed.

## New verified coverage
- 18 presets and validated schema; section reorder, gallery ownership and media validation; AI prevents changes to private gallery, testimonials and enquiry opt-in; actual quality checks and static HTML escaping with no hidden products, script or asset URLs.
- Local PostgreSQL via PGlite: four migrations, RLS, owner-only private turns and enquiries, bounded 50-turn retention, service-only writes, opt-in form, minute throttle, gallery validation on draft and published snapshots, request-key duplication rejection; all previous schema/quotas/publishing/entitlement tests remain green. Hosted Auth and Storage are represented by synthetic metadata stand-ins.
- Chromium: previous nine tests plus editable café design, section ordering, uploaded gallery, FAQ, SEO, contact form opt-in, saved draft reload, responsive mobile and private API/subpage guards; downloadable script-free HTML. All fixtures are labelled demo/synthetic, never customer data.
- Screenshots: docs/screenshots/marketing.png, workspace.png, mobile.png, cafe-editor.png and studio-mobile.png. No remote CI or deployment run.

## Not verified on hosted services
The connected Supabase organization exposed only the unrelated Yuktam project, which was not touched. No actual Groq requests or payment flows were started, no billing activated. The live acceptance harness covers real transcript-to-store, structured edit, protected Storage, gallery, separate pages, cloud publishing, private conversation, enquiries, analytics, version history, and clean-up using two dedicated synthetic accounts. It is NOT executed until the correct dedicated test credentials are configured and approved. Neither the provider key flags nor local tests prove hosted service readiness. Live Razorpay, production email, device/dialect speech accuracy, load tests, restore/monitoring, full accessibility and independent security review remain separate gates.

See P0_P8_UPGRADE.md for precise delivered/deferred scope and OPERATIONS.md for instructions.
