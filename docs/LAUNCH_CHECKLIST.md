# Commercial launch gates

## Implemented and checked locally
- [x] Premium marketing site, owner workspace, responsive preview and usable local demo.
- [x] Recorder, playback and audio upload UI; consent and text fallback.
- [x] Approved GroqCloud-compatible real provider adapters (credentials still needed), validated proposal patch, current-store context, review/apply/discard, failure messages and credit limits.
- [x] Four industry-relevant layouts, catalogue CRUD, featured products, local image compression, search, click-to-call, WhatsApp, maps link and product details.
- [x] Private draft and public snapshot, version restore/undo/redo, optimistic revision and RLS-tested migrations; actual Supabase hosting still needs testing.
- [x] Private product media reservation, server-side WebP optimization, owner-signed preview and approved-storefront proxy implementation.
- [x] QR download, printable shop poster, share link, real analytics RPC and distributed event throttling.
- [x] Auth integration, guarded admin API, plan product/credit/media quotas, audit events, support and data export/deletion implementation.
- [x] Razorpay test-key-only billing adapter, exact-body signature verification and SQL webhook deduplication.
- [x] CI, environment template, local unit/SQL/browser tests and opt-in live acceptance harness.

## Must pass before selling
- [ ] Dedicated Supabase project and actual hosted auth, Postgres, Storage, RLS, SQL advisor and two-tenant test.
- [ ] Groq key and actual inference test in Hindi/Hinglish/English/Kannada; accuracy/latency/usage measurement.
- [ ] Real account signup/email verify/password reset, voice → reviewed AI → publish → update → rollback → analytics, QR on physical device and account deletion test.
- [ ] Razorpay sandbox checkout, payment history/reconciliation, cancel, renewal, webhook retries and failed payment tests; separate approval for live payments.
- [ ] Provider terms and commercial hosting costs, production SMTP, backup/restore, monitoring, security/accessibility/load/Lighthouse testing, legal review.
- [ ] Admin moderation workflows and audit review; support operations and stale media cleanup. Confirm storage, analytics, audio and AI cost controls under hostile traffic.

## Scope gaps (first release)
Custom domains, removing platform branding, owner membership/multiple storefronts, logo/social link support, full UI translation beyond four storefront languages, image understanding, product visibility, promotional-message/analytics assistant and advanced analytics/payment history remain incomplete. Pricing is a hypothesis and the paid entitlements currently enforced are the product/AI/media limits. Market only implemented and verified features.

No commercial launch until external integration passes; no unauthorized charges.
