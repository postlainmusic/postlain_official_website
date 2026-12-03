# Phase 1 verified developer distribution (Development environment)

Cloudflare Pages projects deployed from the public website repository main:
- Ecosystem: `postlain-official-website`, `node scripts/build.mjs main`, `dist/main`, `postlain.com` (custom domain active on 2026-12-03).
- Launcher: `postlain-launcher-web`, `node scripts/build.mjs launcher`, `dist/launcher`, `launcher.postlain.com` (active).
- Downloads: R2 bucket `postlain-official-downloads`; custom domain `downloads.postlain.com`. Check certificate status before claiming public APK reachable.

The launcher source repository is PRIVATE. Its releases and Actions ZIP artifacts must never be used as anonymous website download links. The website's `/api/releases` reads only sanitized R2 metadata from `POSTLAIN_RELEASES` Pages Function binding. Until a verified upload occurs, it returns `available: false` and the download link is disabled. `/api/publish-preview` accepts POST only on `postlain.com`; it checks GitHub Actions OIDC RS256 signature against GitHub's JWKS and pins the real repo id, owner id, workflow path, main ref, audience, commit, valid age, payload size and checksum. No GitHub PAT, Cloudflare API token or signing private key is embedded in website or APK.

For both Pages production environments, set `deployment_configs.production.r2_buckets.POSTLAIN_RELEASES.name` to `postlain-official-downloads`. Website build checks: `node --test tests/*.test.mjs && node scripts/build.mjs [main|launcher]`. CI uses the existing Android APK workflow: Android/native/distribution tests and successful APK build then GitHub Actions OIDC, conditional main-head freshness check, SHA-256 verification and immutable R2 object upload, followed by pointer update. Check actual CI job/publish response and public HTTPS download. A failed upload must fail the publish job and preserve the previous version. Published developer previews are **DEBUG-SIGNED, not device-validated or commercial Stable**.

R2 keys: `android/preview/postlain-dev-<sha12>/postlain-android-dev-arm64.apk` (immutable) and `latest/android-arm64.json` (movable pointer). Each artifact carries source SHA, size and SHA-256. No arbitrary Stable option exists in development. After commerce activation, enable the separately approved 12-per-platform and protected two-Stable retention regime; no legacy deletion runs by default.

Security limits: a verified, at-most-10-minute GitHub OIDC token, 32MiB APK cap, strict MIME and advertised+computed SHA256, no arbitrary object key, no source repo disclosure and no public unauthenticated upload. Do not activate paid R2 overages. The FREE phase requires usage monitoring and emergency manual pause if free quotas approach billing thresholds; runtime automatic enforcement and actual budget lock are NOT implemented. Rate-limit endpoint if traffic becomes abusive. Auth token validation and storage operations are testable with signed synthetic fixtures but public integration must be confirmed live.

Phase 1 missing: real Google OAuth identity provider and recovery flows; issuer-managed signed entitlement production integration; physical KL7 validation; legal/commercial signing, costs and stable promotion. Legacy Cloudflare service removal requires classifying old resources and preserving unrelated services, mail and account/tunnel functionality.

## Live verification after deployment, 2026-12-03
- `postlain.com`, `www.postlain.com`, `launcher.postlain.com`: attached to the intended Pages projects with Cloudflare custom-domain `active` verification and TLS validation. DNS apex/www -> `postlain-official-website.pages.dev`; launcher -> `postlain-launcher-web.pages.dev`. Legacy Pages project was removed after cutover.
- R2 domain `downloads.postlain.com`: ownership + SSL active; bucket `postlain-official-downloads` bound as `POSTLAIN_RELEASES` to both Pages production deployments.
- Both sites deployed code commit `6ef50140f67f6aff822b01f244e650b19dd05373`; verified their deployment logs ran **5/5 Node tests successful**, built and published Pages functions.
- Launcher Actions run [47106356604](https://github.com/postlainmusic/postlain_launcher/actions/runs/47106356604) completed successfully, including an authenticated OIDC publish POST response `published: true`. R2 actually holds `android/preview/postlain-dev-6dc757b5f1cf/postlain-android-dev-arm64.apk` (2,641,460 bytes, SHA-256 `db910a209c52a46eaf850f791cd818590fa0c783f090600b7f74070ef5b71d4b`); `latest/android-arm64.json` points to that exact commit and hash.
- This is a **debug-signed developer preview, not Stable, nor hardware-validated**. Independent public HTTP GET to the download URL or /api/releases was not available in the inspection runtime owing to its DNS access restriction; real end-user download must still be tried. No zero-overage guarantee is demonstrated for R2.
- Obsolete POSTLAIN Pages/Workers/KV explicitly approved for disposal were deleted. Unrelated chess, music, personal portfolio, tunnels, Email Routing and registered domain remain.
- Email Sending has been enabled for `postlain.com` in Cloudflare Free verified-recipient-only mode and DNS reports ready; initial test sends returned `409 sending_not_ready`. Do not claim outbound delivery or arbitrary-recipient OTP works. No paid sending activated.
- Shared ecosystem blueprint policy updated byte-for-byte with Launcher repo; Commercial release channels/12-version retention are deferred to owner-approved commercial mode.

## Download path migration (2026-12-03)
- Canonical site is `https://launcher.postlain.com/download`; the immutable artifact download path is `https://launcher.postlain.com/download/android/<source-sha12>.apk` served from the private R2 binding through Pages Functions. The formerly public custom R2 hostname must be removed only after new Pages deployment succeeds.
- Client releases validation allows only the known same-origin URL form. The route reads only the trusted R2 pointer, derives the immutable key, checks object SHA/size metadata, and streams bytes. It does not permit arbitrary R2 key access or pretend the debug preview is stable.
- Real-device download and installation still require acceptance; CI checks are not a substitute.

## POSTLAIN ID milestone, 2026-12-03
Central Google OIDC endpoint and account page implemented on postlain.com; see docs/PHASE1_IDENTITY.md. Production Client Secret and Google redirect URI registration still pending. No live OAuth success claimed.

## Immutable release link fix (2026-12-03)
APK links now identify an immutable 12-hex source commit and serve only the fixed, authenticated-publisher R2 object path, validating its full 40-hex source_commit metadata, SHA-256 and size. Older retained APK URLs remain accessible after a newer preview is published. HEAD metadata is supported; arbitrary bucket keys are not. This does not replace actual browser download/device acceptance, and retention/restore lifecycle is still a separate test gate.
