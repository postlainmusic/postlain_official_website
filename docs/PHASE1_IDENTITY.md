# POSTLAIN ID — Phase 1 development

Canonical account page: https://postlain.com/id/

**Google OAuth redirect URI:** https://postlain.com/api/auth/google/callback

Google Web OAuth Client ID is public in Cloudflare Pages configuration. The owner has **not yet added Client Secret**, which is required through Cloudflare Pages production encrypted secret. Never paste the secret in chat or commit to repository.

Cloudflare D1 database postlain-identity-dev holds users, one-use OAuth state and hashed web sessions. Schema is stored in migrations/0001_postlain_identity.sql. No Google access or refresh token stored. OAuth uses one-use state cookie, PKCE, nonce, Google RS256 JWKS signature, issuer/audience/time/verified email checks. Seven-day web cookie is Secure HttpOnly SameSite=Lax and host-only. Registration uses verified Google subject; username is unique and can be chosen once. Signed-out sessions are revoked. API blocks unapproved hosts and cross-origin writes. Google sign-in remains disabled until secret configured.

Out of scope and not yet working: native login, device registry, offline entitlement, password set/change, phone verification, Admin recovery, rate limits, operational usage monitoring, full recovery drills and end-to-end Google consent test. No public signup is claimed until Google login works.

D1 free plan enforces daily cap by failing excess operations, rather than enabling paid overage automatically. No SMS, paid Google API or billing enabled.
