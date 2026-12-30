# Live acceptance — dedicated NirmaanSetu environment only

No connected NirmaanSetu Supabase project was visible on 30 December 2026; only Yuktam was accessible, and was not modified. The founder approved GroqCloud Free, not paid billing. Real keys must stay in the user's private environment. See OPERATIONS.md for migrations, preflight and Vercel configuration.

## Actual voice → website test
1. Create/choose a separate NirmaanSetu staging project. Verify exact ref; never point to Yuktam or a production customer DB.
2. Apply three migrations (only pending ones), verify supabase/preflight.sql. Set .env.local: correct URL and keys, APP URL, GROQ_API_KEY, independent ANALYTICS_HASH_SECRET. Start app.
3. Record a short synthetic café description (no real personal data): "Meri café ka naam Nirmaan QA Café hai, Bengaluru mein hai, 10 am se 8 pm. Cappuccino 140 rupaye aur cold coffee 170 rupaye." Save as .weba, .webm, .mp3, .wav etc. Use a file <3.75 MB.
4. Set local test variables (PowerShell):
```powershell
$env:NIRMAAN_LIVE_TEST = "1"
$env:TEST_SUPABASE_URL_MATCH = "https://YOUR-DEDICATED-STAGING-REF.supabase.co"
$env:TEST_APP_URL = "http://localhost:3000"
$env:TEST_AUDIO_FILE = "C:\path\to\your-synthetic-audio.webm"
npm run test:live
```
The harness creates two synthetic users, transcribes real audio, sends the actual transcript into AI, refines a follow-up with known prices, tests actual Storage/logo, tenant denial, draft/public isolation, 7-day analytics, real price edit, unpublish and account deletion. It uses up to four AI attempts for the first test account; avoid repeating in quick succession. Its cleanup runs on failure too. Do not run against production. Inspect actual transcript accuracy yourself; successful output alone is not accuracy proof.

5. Manually repeat using your real account with Hindi, Hinglish, Kannada and English; approve only correct prices/contact/hours. Confirm email signup/reset, Google optional, QR on real phone, uploads, version restore, stale revision, account deletion after fresh sign-in. Compare with accepted transcript, measure response time, failures and credits.
6. If provider errors, verify model access and quota; if database flag or reserve RPC fails, use preflight in correct project. Never enable billing to make a test pass without approval.

## Razorpay gated test
Leave all RAZORPAY_* variables blank unless founder authorizes sandbox setup. Use rzp_test_* only. Create two test-mode provider plans corresponding to pricing hypotheses, configure test webhook (/api/billing/webhook) and secret. Test checkout success, pending state, failed payment, signed/replayed/bad signature webhooks, cancellation, downgrade attribution, renewal, and reconciliation after ambiguous network error. Verify status and provider dashboard before unlocking creating reservation. No live checkout or real card/bank data.
