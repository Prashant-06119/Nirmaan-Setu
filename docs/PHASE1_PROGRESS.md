# Historical Phase 1 — integration recovery patch

> Historical record of the uploaded patch, superseded by RELEASE_CANDIDATE.md and the latest VERIFICATION.md.

Changes: canonical URL resolver for metadata, sitemap and robots; authenticated cloud failure now hides demo content and editor; WebA uploads normalized to WebM filename; health endpoint performs bounded read-only table probes and explicitly labels provider checks as configuration only.

Database probes do not verify RLS, RPC permissions, Storage or AI inference. Apply the existing migrations in order only after inspecting the target database; never apply to Yuktam. Verify the existing `reserve_ai_credit_v2` and `save_store_v2` signatures, then run the existing live acceptance suite on a dedicated test project. Set NEXT_PUBLIC_APP_URL to the actual production origin. No new migration or paid service is required by this patch.

Validation: dependency installation blocked in this environment (registry/cache unavailable). Run npm ci, npm run typecheck, npm test, npm run test:db, npm run build, npm run e2e before merging. No production deployment or database changes made. Phases 2–8 remain pending.
