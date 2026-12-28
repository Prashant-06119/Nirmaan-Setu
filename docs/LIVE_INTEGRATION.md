# Live integration — gated on founder credentials

As of 28 December 2026, the founder approved GroqCloud Free and requested that the existing Yuktam Supabase project(s) remain untouched. The connected organization could not create another free project due to its active-project limit. No new project was created. GroqCloud console requires sign-in and no API key is present in the development environment. Do not enable billing.

## Configuration
1. Arrange a separate Supabase project; use its Project URL, publishable key and service-role/secret key exclusively. Run both migration files, in order, in that project's SQL Editor. Never run them against Yuktam. Confirm email authentication and configure redirect URLs for login and recovery. Check Supabase database/security advisors and bucket privacy in the dashboard.
2. In VS Code PowerShell: `Copy-Item .env.example .env.local`. Fill ONLY your new project's credentials and an authorized GroqCloud Free key. Leave Razorpay blank unless authorized to perform test-mode setup. Secret keys remain in .env.local (ignored by Git).
3. `npm ci`, then `npm run dev`. Verify http://localhost:3000/api/health. The flags report configuration presence, **not** successful provider/network verification.
4. Sign up, confirm your email, create a password reset and test the recovery link. Google sign-in requires a configured OAuth app.
5. Record a short benign, synthetic shop description in Hindi/Hinglish. Consent, transcribe it, correct the text, generate and review. Repeat in English and Kannada and measure accuracy and timing. Never submit sensitive customer data or real secrets as test input.

## Opt-in automated real integration
The included `tests/live-acceptance.ts` requires the app running with the same new project and configured provider. It creates two synthetic emails using the Supabase admin API and consumes 3 actual AI attempts; no payments. It checks real login, STT response, AI extraction with factual price, image processing & private Storage, private save, RLS cross-tenant rejection, public publish, analytics, AI edit, snapshot isolation, versions, unpublish and cleanup. It does not check actual inbox delivery or speech accuracy. Use only a dedicated test project. Set the following in your private .env.local:
```
NIRMAAN_LIVE_TEST=1
TEST_SUPABASE_URL_MATCH=<exact dedicated project URL>
TEST_APP_URL=http://localhost:3000
TEST_AUDIO_FILE=<absolute path to a short synthetic business speech file>
```
Then run `npm run test:live` in another terminal. It attempts to delete only the two synthetic accounts it creates. A cleanup error reports the synthetic user ID; remove that account and its media manually only after verification. If the test fails, fix the actual issue; do not disable or fake the test.

## Separate test-mode billing gate
Use actual Razorpay test credentials and two test plans; configure signed webhook callback. Test checkout, cancellation, duplicate and delayed webhooks, active entitlements, declined payment and reconciliation. The current subscription checkout implementation does not support live keys. A financial/legal/privacy review and production provider agreements are necessary before accepting money.

## Operational launch gates
- Confirm limits and costs for Supabase, Groq, commercial hosting and transactional email. Free plans have usage and eligibility limits; NirmaanSetu is not entitled to unlimited free resources. For production, consider the actual commercial hosting plan and obtain approval before spending.
- Monitor usage per model; reserved/failed attempts consume credits. The configured cap is a request ceiling, not a monetary guarantee. Verify audio upload duration independently before increasing limits.
- Set up backup/restore, support inbox, incident response, monitoring and abuse/moderation. Check stream limits, image storage retention (saved versions retain old images), database row volume, analytics throttle retention and provider privacy.
- Verify an explicit commercial launch checklist, payment flow, accessibility audit, actual Lighthouse/slow-device test, live integration and legal review. Deploy only a separate NirmaanSetu project after founder approval.
