# POSTLAIN ID — Phase 1 development

Canonical account page: https://postlain.com/id/

**Google OAuth redirect URI:** https://postlain.com/api/auth/google/callback

Google Web OAuth Client ID is public in Cloudflare Pages configuration. The owner has **not yet added Client Secret**, which is required through Cloudflare Pages production encrypted secret. Never paste the secret in chat or commit to repository.

Cloudflare D1 database postlain-identity-dev holds users, one-use OAuth state and hashed web sessions. Schema is stored in migrations/0001_postlain_identity.sql. No Google access or refresh token stored. OAuth uses one-use state cookie, PKCE, nonce, Google RS256 JWKS signature, issuer/audience/time/verified email checks. Seven-day web cookie is Secure HttpOnly SameSite=Lax and host-only. Registration uses verified Google subject; username is unique and can be chosen once. Signed-out sessions are revoked. API blocks unapproved hosts and cross-origin writes. Google sign-in remains disabled until secret configured.

Out of scope and not yet working: native login, device registry, offline entitlement, password set/change, phone verification, Admin recovery, rate limits, operational usage monitoring, full recovery drills and end-to-end Google consent test. No public signup is claimed until Google login works.

D1 free plan enforces daily cap by failing excess operations, rather than enabling paid overage automatically. No SMS, paid Google API or billing enabled.

## Account-bound device registry foundation (2026-12-03)
- D1 migration `0002_postlain_devices.sql` adds one registered pseudonymous installation hash per account and platform, with no raw hardware/device IDs.
- GET/POST `/api/devices` is strictly POSTLAIN apex host + existing same-origin authenticated web session for changes, stores only lower-case SHA-256-formatted installation hashes and optional labels; one enrollment per platform, no silent transfer or cross-account takeover.
- Developer tests exercise binding, idempotence, invalid origins and conflict. This is NOT Android native account authentication, cryptographic possession proof, QR transfer, revocation or a complete commercial entitlement issuer. Google login live and native enrollment remain gates.
- The Cloudflare D1 migration was applied after recording a Time Travel bookmark; a full restore drill is still outstanding.

The contacts UI stays hidden until the contacts schema and a session with a registered username are available. Apply 0003_contacts.sql only after backing up the intended environment and validating a restore. Only invitation digests are persisted. A new invite supersedes the previous one. One recipient, ten minutes, 100 friends per account. A connected user sees only a username. Use server-side session checks and same-origin POST. This is not game presence, private messaging or a native Android friend list.
