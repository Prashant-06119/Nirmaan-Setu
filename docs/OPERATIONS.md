# Deploy, diagnose and operate the RC

## 1. Back up and apply only pending migrations
Use the NirmaanSetu project, NOT Yuktam. Verify the project ref and Vercel's NEXT_PUBLIC_SUPABASE_URL are the same. Export/backup database and Storage as permitted by the account before migrations. In a **fresh** dedicated test project apply these files in order:
1. supabase/migrations/20261228011147_initial_schema.sql
2. supabase/migrations/20261228013102_commercial_hardening.sql
3. supabase/migrations/20261230040000_release_candidate.sql
4. supabase/migrations/20261230050507_advanced_workspace.sql
5. supabase/migrations/20261230061036_multi_store_jobs_domains.sql
6. supabase/migrations/20261230093252_refund_failed_ai_credits.sql

Apply only pending migrations after checking the read-only preflight against the correct project; do not rerun previously applied SQL. If the first four are already installed, apply files 5 and 6 only. If the first five are installed, apply file 6 only. All preflight rows must be true before promoting RC.3. Existing shops become primary shops. Back up before migration; never apply SQL to Yuktam. Once owners create multiple stores, do not roll the app back to an older one-store client (its reads assume one row per owner). Use a compatible RC.3 patch instead. Do not ignore an SQL error or disable RLS.

## 2. Local setup (PowerShell)
Extract the archive to a separate folder. Keep your original project as backup. Copy your existing .env.local privately or create from .env.example. Do not commit it. Verify Node 24.
```powershell
npm ci
npm run typecheck
npm test
npm run test:db
npm run build
npm run dev
```
From a second terminal:
```powershell
npm run preflight -- http://localhost:3000
```
All required local app health checks should show OK. A missing billing test key is permissible. Preflight does not start a chargeable request and never prints keys. It does not prove inference, auth, or payments. To generate an independent analytics hash secret, run:
```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```
Use output privately in .env.local and Vercel. Use project URL, publishable key, server-only service-role key, GROQ_API_KEY; preserve approved model names. Restart the dev server for env changes.

## 3. Staging and deployment
A credential-free preview may be built before SQL preflight; do not promote it to production before SQL preflight and hosted acceptance succeed. Copy RC source changes into your existing Git working tree (keep .git, .env.local; exclude node_modules, .next and test-results). Review changes with git status and git diff. Create a release branch and push it; do not force-push.
```powershell
git switch -c release/nirmaansetu-rc1
git add .
git diff --cached --stat
git commit -m "NirmaanSetu release candidate: AI review, commercial features, secure publish"
git push -u origin release/nirmaansetu-rc1
```
Use GitHub Actions results and a Vercel preview linked to a dedicated Supabase test project. Verify the correct Vercel project, root directory containing package.json, build command npm run build, Next.js framework and environment names. Set Production and Preview env intentionally; don't point a preview at production for synthetic account tests. Set NEXT_PUBLIC_APP_URL to canonical HTTPS production origin. Set Supabase Auth redirect allowlist for exact staging/production login URLs. Then run:
```powershell
npm run preflight -- https://your-preview.vercel.app
```
Run the opt-in real acceptance script in LIVE_INTEGRATION.md; verify actual app flows in mobile browsers. Do not promote production until all launch gates pass and commercial hosting eligibility is confirmed. No live payments.

## 4. Operations and incident response
- Keep secrets out of Git, screenshots, logging and support messages. Rotate exposed credentials and revoke sessions when appropriate.
- Daily: inspect failed AI reservations, actual provider quota/latency, Supabase/Vercel error rate, webhook delivery, Storage usage and support requests. Track requests per active shop, retry rate, storage size and costs. Set budget alerts/caps where providers allow; default app cap is 30 attempts/day, not a guaranteed money cap.
- On AI outage: keep existing public shops online; offer text/manual editing and investigate provider config before increasing quota.
- On database migration mismatch: do not create fallback/demo records for signed-in users; inspect project, preflight, PostgREST schema cache and migration errors. RC save intentionally fails if its new RPC is absent.
- On ambiguous test checkout: look up provider dashboard by the Nirmaan owner note, reconcile exact subscription ID/status and only release the creating lock when confirmed no subscription is active. Do not automatically retry an ambiguous creation. Webhook replay test required.
- On suspected data exposure: block affected endpoint at host, revoke secrets as appropriate, preserve restricted incident evidence and contact affected operators after investigation. Do not log private audio/transcripts or token values.
- For rollback: keep last green commit and DB backup. Revert app via Git/Vercel only after checking compatibility; do not blindly drop new triggers or restore an old DB over new customer edits. RC schema is additive; old code may strip newer optional fields during resave, so pause edits while rolling back. Restore test backups before any real restore.
- Before commercial sale: configure verified support address, SMTP, production monitoring/alert escalation, backups and restore drills, retention/asset cleanup, security reviews and load tests. Confirm hosting/provider commercial terms and costs. Do not advertise uptime or SLA before measuring.
