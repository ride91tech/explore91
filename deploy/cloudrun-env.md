# Production configuration — `explore91-api`

What the Cloud Run service is configured with. This is the only record outside
Cloud Run itself, so update it in the same change as any
`--update-env-vars` / `--update-secrets` / `--remove-env-vars` you run.

Project `explore91`, region `asia-south1`. Recorded **2026-12-28** from
revision `explore91-api-00033-gel` (deployed 2026-11-15).

This repository is public. Values are written out only when they are
already public (they ship in the app, a web page or a DNS record). Everything
else is described, not copied — read the real value with
`gcloud run services describe explore91-api --region asia-south1 --project explore91`.

## Plain environment variables

| Variable | Value | Notes |
|---|---|---|
| `DB_NAME` | `explore91` | |
| `PUBLIC_BASE_URL` | `https://explore91.com` | Canonical and `og:url` origin for the server-rendered pages |
| `ALLOWED_ORIGINS` | `https://explore91.com,https://www.explore91.com,https://explore91.vercel.app` | Set with `deploy/allowed-origins.yaml`; commas need the flags-file |
| `TRUSTED_PROXY_HOPS` | `1` | One Google front end. See `docs/VERCEL_WEB_HOSTING.md` §3 before changing |
| `ANDROID_CERT_FINGERPRINTS` | debug + upload key SHA-256 | Both listed in `backend/.env.example`. **Add the Play app-signing key before a Play release** |
| `ADMIN_EMAILS` | two addresses | Not copied here. Can self-grant admin |
| `DEV_AUTH_ENABLED` | `true` | **Opens `POST /api/auth/dev` — signs in as any email.** Remove once real sign-in is in use (`docs/EMAIL_OTP_SETUP.md` §6) |
| `KAPSO_PHONE_NUMBER_ID` | the connected WhatsApp number's ID | Currently the **Ride91** number, for testing |
| `KAPSO_OTP_TEMPLATE` | `explore91_otp` | Meta-approved authentication template |
| `KAPSO_OTP_TEMPLATE_LANG` | `en` | |

## Secrets (Secret Manager)

The runtime service account `597388632883-compute@developer.gserviceaccount.com`
needs **Secret Manager Secret Accessor** on each, or the revision fails to start.

| Variable | Secret | Version |
|---|---|---|
| `MONGO_URL` | `explore91-mongo-url` | `latest` |
| `KAPSO_API_KEY` | `explore91-kapso-api-key` | `latest` |
| `OTP_PEPPER` | `explore91-otp-pepper` | `latest` |

## Deliberately unset

| Variable | Effect |
|---|---|
| `OTP_EMAIL_BACKEND` and the `MSG91_*` / `RESEND_*` group | Email sign-in is off; `/api/auth/methods` reports `email: false` |
| `OTP_PHONE_BACKEND` | Defaults to `kapso` — the only value allowed on Cloud Run |
| `ANTHROPIC_API_KEY` | `/api/ai/*` answers 503. No screen links to the AI pages |
| `APPLE_AUDIENCES` | Apple sign-in off |
| `IOS_APP_ID` | `apple-app-site-association` is withheld rather than served wrong |
| `PRIVACY_CONTACT_EMAIL` | Defaults to `privacy@explore91.com`, which **cannot receive mail** — `explore91.com` has no MX records |

## Changing it

Never `--set-env-vars`: it replaces the whole set and silently drops anything
not listed. Use `--update-env-vars` / `--update-secrets`, deploy to a tagged
revision with `--no-traffic`, check it, then move traffic. The full procedure
is `docs/DEPLOY_PLAN_001.md` §5.
