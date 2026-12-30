# Architecture and decisions

## Flow
Browser workspace → MediaRecorder or typed description → authenticated POST /api/ai → configured STT/LLM provider → Zod validated patch, applied deterministically to existing storefront → owner confirmation → POST /api/store → service-only SQL transaction → draft and versions → approved public snapshot → /shop/[slug]. Public events use POST /api/analytics.

The client stores local demo drafts separately. The Supabase client verifies bearer tokens server-side; store services enforce ownership from the verified user, never a caller-provided owner ID. Private tables have RLS; public storefronts contain only approved content, not drafts. Service-role keys live only in server files and environment. Billing webhooks require exact-body HMAC and event-id deduplication, then fetch current provider status; paid plans never activate on browser confirmation.

## ADRs (adapted from Agency Agents)
- Modular monolith, not independent runtime agents. Fewer calls and less orchestration complexity; scale provider requests and analytics storage later.
- Structured schema and four layouts rather than arbitrary AI-written HTML/JS. Safer and maintainable, but design range is bounded.
- JSONB store aggregate and separate published snapshot + version rows. Transactional update with a service-only function; simplifies initial single-owner storefront and avoids private information leaking through public list queries. Future membership/normalized inventory migration required for enterprise and multi-shop.
- No intentional raw audio persistence. Browser captures up to two minutes, uploads <=3.75 MB, provider adapter handles actual inference. This reduces privacy exposure but lacks sample-rate normalization, diarization, timestamps and provider-specific audio preprocessing.
- Cloud product images are re-encoded as WebP with Sharp, capped at 1200px/2MB and stored in a private bucket using owner-scoped UUID paths. Drafts and versions store only asset references; SQL validates ownership, and the public image proxy returns only images referenced by the approved snapshot. Demo images are compressed and kept locally. Asset reservation limits 15/75/200 MB by plan and 30 uploads/hour; old version imagery is preserved. Lifecycle reclamation and physical Storage verification remain pending.
- JWT bearer verification + service role on server-only mutations. RLS still protects all user-accessible data. Distributed analytics throttling now uses a server-side HMAC subject and minute bucket; AI reservation uses atomic global/day and per-owner minute/month limits. Further trusted-proxy bot filtering, stronger CSP, endpoint-specific limits and revocation verification remain needed.
- Free tier: 10 products, 5 combined speech/generation requests per month. Starter: 50/40, Business: 200/120. Credit is reserved before provider call (including failures) to contain costs; reservation records include success/failure and reported text token usage. Combined global cap defaults to 30 attempts/day with 4 per owner/minute. This is not a hard monetary spend limit. The product limits are enforced in SQL, not only UI. Credits are counted by UTC month. Business attribution removal is now enforced by the RC migration; downgrade restores attribution.
- Two sample storefronts, clearly labelled demo. Generated photo is illustrative. Four selectable design layouts and palettes render real stored data; no fake AI results. AI receives a compact catalogue (up to 40 relevant products, no image bytes) and returns a typed patch. Unknown or conflicting product IDs and invalid patches are rejected. Owners review before application; large-catalogue edits may need more specific commands. All 11 declared storefront languages now have localized navigation/product/contact labels; native review and full owner workspace translation are pending.

## Costs (illustrative scenario, not provider quotes)
Price assumptions only: 1 minute transcription per active owner/month at ₹1, 2 generation/edit calls/month at ₹0.20 each, 10 MB imagery per active owner per month, 100 visits per shop per month. AI variable cost = ₹1.40 x active owners. If separate speech time or LLM usage increases, cost grows proportionately.
| Active owners | Speech | LLM | Model usage subtotal | Image storage (assuming 10 MB each) | Shop page visits |
|---|---:|---:|---:|---:|---:|
| 100 | ₹100 | ₹40 | ₹140 | ~1 GB | 10,000 |
| 1,000 | ₹1,000 | ₹400 | ₹1,400 | ~10 GB | 100,000 |
| 10,000 | ₹10,000 | ₹4,000 | ₹14,000 | ~100 GB | 1,000,000 |
Add database/hosting base and overage, image storage/egress, transactional email, payment fee/tax and monitoring based on actual provider contract. Payment fees = successful revenue × quoted % + fixed fees/taxes. Actual model token cost = input tokens × input price + output tokens × output price. No claim these assumed model prices are currently available; record actual usage and quotes before setting spending limits.

## RC compatibility gate
The new save_store_v3 wrapper calls existing save_store_v2 under new database triggers. It prevents deploying RC writes against a database missing logo/visibility/branding protections. Hidden catalogue items are filtered from approved public JSON; logos must be owner-ready assets. The public media proxy independently verifies ownership and approved snapshot membership. Conversation history is bounded and session-only; follow-ups operate on temporary proposals, then owner explicitly applies. The UI never treats analytics unavailable as zero.
