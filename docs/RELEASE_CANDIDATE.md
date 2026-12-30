# NirmaanSetu 1.0.0-rc.1 — historical eight-workstream baseline

Superseded by the P0–P8 software upgrade, see P0_P8_UPGRADE.md.
30 December 2026 · release candidate, not a commercial-launch certification

## What this release preserves
Next.js/TypeScript, Supabase Auth/Postgres/Storage, Groq-compatible real AI, navy/saffron/ivory interface, landing page, workspace, version history, product media, QR, WhatsApp, public snapshots, admin and support. Existing Phase 1 fixes are included. No unrelated database, hosting plan, live payment, or API billing was changed. The upstream MIT Agency Agents references remain in .agents. Their architecture, AI, frontend, code-review and DevOps review discipline informed the work; no new runtime "agency" model or pretend specialist agents were added.

| Phase | Delivered in this RC | Remaining real-world gate |
|---|---|---|
| 1 Integration | canonical URL, WebA normalization, authenticated workspace isolation, database health and RC migration preflight; voice-to-store acceptance harness | hosted Supabase migration/Storage/Auth and real Groq credentials/inference must pass |
| 2 AI | bounded conversational follow-ups on unapproved proposal, deterministic change review, facts and prices explicit, copy/translation/promotion prompts, validated patch, contextual quota | regional ASR, factuality and provider latency need measured tests |
| 3 UX | business-specific presets, café demo, readable image-free hero, toolbar, logo, responsive preview, 11 storefront label locales | native-language review, usability and device/accessibility audit |
| 4 Commercial | business logo, Instagram/Facebook, private hidden products, Business-plan attribution removal/downgrade, 7/30-day and all-time recorded events, existing QR | individual shop custom domains, richer analytics, team accounts and detailed payment history not implemented |
| 5 Billing | test-key-only checkout/cancel, pending/ambiguous checkout lock, safe provider links, signed webhook/replay protection, status refresh | actual Razorpay sandbox checkout/retry/failure/renewal/reconciliation and approval for live payments |
| 6 Security | typed validation, fail-closed versioned save, DB logo ownership, hidden products absent from anonymous data, recent sign-in deletion, generic unexpected errors, isolated analytics secret, admin moderation audit | independent penetration test, abuse/retention strategy, ongoing vulnerability checks |
| 7 Production | locked dependencies, quality CI, screenshots, read-only SQL preflight and deploy/runbook | dedicated staging, monitoring/backup restore, real load test, suitable commercial hosting |
| 8 Launch | pricing hypotheses, pilot and go/no-go plan (see MARKET_LAUNCH.md), honest product scope, existing legal drafts | pilot interviews, actual funnel/costs, legal approval, paid launch authorization |

## Important design decisions
- New migration is additive and uses existing JSONB schema: old drafts still parse. The RC API calls save_store_v3, which only exists after the RC migration. Apply migration before deploying the new app. It is a deliberate fail-closed compatibility gate, not a replacement DB.
- Hidden products count toward the owner's plan limit; they remain in private draft/version, not published JSON, public media or product analytics. Logo uses the same private media system/quota. Business brand removal is enforced at DB write time; downgrade restores attribution on the public snapshot without touching other content.
- First and follow-up AI proposals are not saved until owner explicitly applies/saves; follow-up history is session-only (last three user instructions and six questions per turn). Raw audio is not stored by the app. AI does not get logo bytes or social/entitlement settings. Generation is a validated data patch, not arbitrary executable code.
- No paid API or live Razorpay keys are enabled. On ambiguous checkout failure a support operator must reconcile a test subscription before resetting the lock. No false success or automatic second subscription.
- Analytics totals are events, not unique customers/revenue. The secret must be independent of the service role key and at least 32 characters. Missing analytics does not block private draft retrieval.
- Custom domains per storefront, invoice/payment history, priority support, image recognition, full translated owner workspace and multiple shops/team roles are not included; do not sell them as working.
