# NirmaanSetu
**Speak Local. Go Digital.** — निर्माण सेतु

A voice-first SaaS for Indian small retail businesses, implemented as a Next.js/TypeScript modular monolith. This is a locally tested commercial foundation, **not an externally verified production release**. Local demo and editor work without keys; real cloud workflows require setup.

## Run locally (Windows / macOS / Linux)
Install Node.js 22+ (Node 24 used in verification). Extract this ZIP, open the nirmaansetu directory in VS Code, open Terminal and run:
```bash
npm ci
npm run dev
```
Open http://localhost:3000. Use **Start free / Speak to build** to explore the workspace. The example store and local edits are labelled demo data. Local draft persistence uses browser localStorage only; it is not cloud hosting.

## Enable real cloud functionality
1. Create a **new** Supabase project for NirmaanSetu (not an existing unrelated project). Run all five SQL migration files in `supabase/migrations/` in ascending filename order, once each, using the SQL Editor or Supabase CLI against that dedicated project. They include RLS, privileges, private Storage, transactional publishing, quotas and billing idempotency. Do not use the existing Yuktam database.
2. Copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`). Fill the Supabase URL and publishable key; set server-only service-role key from the same project. Do not expose or commit the latter.
3. In Supabase Authentication, enable email sign-up, email confirmation and password reset; add `http://localhost:3000/login`, `http://localhost:3000/login?recovery=1` and equivalent deployment callbacks to the redirect allowlist. Configure production SMTP before launch. Google OAuth is optional if configured in Supabase and NEXT_PUBLIC_GOOGLE_AUTH=true.
4. The approved provider is **GroqCloud Free**. Sign in at https://console.groq.com/keys, create an API key and privately enter it into `GROQ_API_KEY` in `.env.local`. Defaults: `openai/gpt-oss-20b` for structured edits and `whisper-large-v3-turbo` for transcription. Do not paste secrets into chat or commit them. Verify the account's model access, rate limits and data policies; never activate billing without approval. The app defaults to 30 combined AI attempts/day across all owners. Set `ANALYTICS_HASH_SECRET` to an independent 32+ character random value. Run the read-only `supabase/preflight.sql` in the correct project's SQL Editor and `npm run preflight` against your app. If earlier migrations already ran, apply only missing migration files in order after inspecting preflight results (release candidate, advanced workspace and platform migrations are required). Restart Next after changes.
5. Sign up, verify email, log in, record or type a business description, transcribe, generate, review proposal, enter missing information, add products, save, publish, then visit the generated /shop/<slug> URL. Update and publish again; check draft and public content are separate.
6. In Supabase Auth, assign admin via trusted server-side app_metadata.role='admin' (never user_metadata). The /admin route checks the verified role on the server.
7. For optional Razorpay **test mode only**, create test-mode ₹199 and ₹499 monthly plans, set corresponding plan ID variables, test API ID (rzp_test_...), secret and webhook secret. Configure webhook URL /api/billing/webhook with subscription events. The provider-hosted test checkout activates entitlements only when a signed webhook is validated and fetch of the provider subscription confirms active status. No live payment support yet.
8. Deploy a separate project to Vercel with all environment variables (including NEXT_PUBLIC_APP_URL); confirm commercial usage eligibility and costs before launch. The shared renderer serves all stores. HTTPS is required for browser microphone on deployed origins.

## Development checks
```bash
npm run typecheck
npm test
npm run test:db
npm run build
npx playwright install chromium
npm run e2e
```
Browser tests run production build and test the unconfigured local demo, not authenticated production workflows. To include synthetic-media recording test with a supported local Chromium binary set CHROMIUM_PATH. See docs/VERIFICATION.md. For the opt-in live acceptance suite, see docs/LIVE_INTEGRATION.md.

## Architecture and next steps
Read docs/P0_P8_UPGRADE.md, docs/RELEASE_CANDIDATE.md (historical), docs/OPERATIONS.md, docs/VERIFICATION.md, docs/MARKET_LAUNCH.md and docs/LAUNCH_CHECKLIST.md. Original Agency Agents files plus project adaptations are included in .agents and AGENTS.md.

See [RC.3 platform scope](docs/PLATFORM_RC3.md) for multi-store, background AI and custom-domain operations.
