# POSTLAIN Web 2.0 — Production Architecture

Authoritative engineering map of `postlainmusic/postlain_official_website` (`main` branch).

## 1. Ownership & Design Boundary
- **Visual design & art direction** (layout, typography, tokens, motion, product presentation): owned by ChatGPT's Web 2.0 creative system — see [WEB_CREATIVE_DECISION_LOG.md](WEB_CREATIVE_DECISION_LOG.md).
- **Engineering foundation** (build system, Cloudflare topology, security headers, POSTLAIN ID, R2 downloads, shared headless primitives, SEO, WCAG 2.2 AA semantics, observability, testing): owned by this repository's engineering layer.

## 2. Production Topology

| Surface | Repo Source | Build Command / Output | Cloudflare Target | Custom Domain(s) | Functions / Runtime | Bindings |
|---|---|---|---|---|---|---|
| **POSTLAIN Corporate + ID + Legal + LOSTPAIN** | `index.html`, `sites/{id,lostpain,privacy,terms}/`, `assets/*` | `node --test tests/*.test.mjs && node scripts/build.mjs main` → `dist/main` | Pages: `postlain-official-website` | `postlain.com`, `www.postlain.com` | `functions/api/**` | D1 `POSTLAIN_ID_DB` (`postlain-identity-production`), R2 `POSTLAIN_RELEASES` (`postlain-official-downloads`), Env `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| **POSTLAIN Launcher** | `sites/launcher/` | `node --test tests/*.test.mjs && node scripts/build.mjs launcher` → `dist/launcher` | Pages: `postlain-launcher-web` | `launcher.postlain.com` | `functions/index.js`, `functions/latest.json.js`, `functions/download/**`, `functions/api/releases.js` | R2 `POSTLAIN_RELEASES` (`postlain-official-downloads`) |
| **POSTLAIN Life / Finance** | `sites/finance/` | `node scripts/build.mjs finance` → `dist/finance/worker.mjs` | Worker: `postlain-finance-download` | `finance.postlain.com` | Single-module Worker (`sites/finance/worker.mjs`) | R2 `FILES` (`postlain-finance-releases`) |
| **LOSTPAIN Standalone** | `sites/lostpain/` | `node scripts/build.mjs lostpain` → `dist/lostpain` | Standalone static target (also served at `postlain.com/lostpain/`) | `postlain.com/lostpain/` (canonical) | Static only (zero scripts/forms/payments) | None |
| **CV Portfolio** | `sites/cv/` | `cd sites/cv && npm run build` → `sites/cv/dist` | Pages: `postlain-cv-portfolio` | `cv.postlain.com` | Static (`esbuild` + `three` lazy bundle, ≤144 KiB gzip) | None |
| **Operations Sandbox** | `sandbox/` | Isolated local Node 22+ server (`127.0.0.1` only) | **Never deployed publicly** | Loopback only | `sandbox/server.mjs` + SQLite `sandbox/ledger.mjs` | Local ephemeral Bearer token |

## 3. Shared Web Platform Primitives
- **`assets/platform.css`** (headless, zero visual overrides):
  - Progressive cross-document View Transitions (`@view-transition { navigation: auto; }`) gated inside `@media (prefers-reduced-motion: no-preference)`.
  - `scroll-padding-top: var(--nav-height, 76px)` and `.sr-only`.
- **`assets/platform.js`** (headless, zero trackers):
  - Sets `html[data-js="1"]` and exposes `window.POSTLAIN` (`reducedMotion`, `hidden`, `onVisibilityChange`, `observeOffscreen`, `announce`, privacy-first `track` hook, `reportError`).
- **`lib/observability.mjs`**:
  - Structured JSON error logger (`logError`) with automatic redaction of tokens, secrets, cookies, passwords, emails, and private identity fields (`sanitizeDetails`).

## 4. Build Verification & Fail-Closed Guards
`scripts/build.mjs [main|launcher|lostpain|finance|all]` fails closed on:
- Missing source files or referenced `/assets/...` paths.
- Unresolved `{{...}}` template tokens (outside intentional SSR tokens `{{VERSION}}` and `{{SIZE}}`).
- Invalid JSON-LD (`<script type="application/ld+json">`).
- Missing security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`).
- Inline `'unsafe-inline'` styles in `dist/launcher` or `dist/finance/worker.mjs` (both pin exact SHA-256 style hashes in CSP).

## 5. Security, Identity & Distribution Boundaries
- **Security Headers**: All public surfaces send `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and strict CSP.
- **POSTLAIN ID (`postlain.com/id/`)**:
  - Google OIDC with 256-bit `state`/`nonce`, PKCE `S256`, RS256 JWKS verification (rejecting `crit`/`jku`/`jwk`/`x5u` and stale `iat`), `__Host-` `Secure; HttpOnly; SameSite=Lax` cookies, HTTPS host & exact `Origin` checks on writes, streaming-safe `readJsonBody` byte-size caps, and automatic expired session pruning.
- **Dynamic Android Distribution**:
  - **Launcher (`launcher.postlain.com`)**: `lib/qualified-android.mjs` reads `catalog/v1/catalog.json` (`id === "postlain.apk"`) from R2 `postlain-official-downloads`, verifies object size & SHA-256, and falls back safely to the pinned release if the catalog is absent. `/` renders SSR version/size; `/download` streams the verified APK directly; `/latest.json`, `/api/releases`, and `/download/android/<sha256>.apk` remain active for updaters and CI.
  - **Life (`finance.postlain.com`)**: Reads `latest.apk` metadata from R2 `postlain-finance-releases`, serves SSR `/` with SHA-256-hashed CSP, `/latest.json`, `/download`, `/robots.txt`, and `/sitemap.xml`.
- **LOSTPAIN & Sandbox Separation**: `sandbox/` is excluded from all public builds and verified by `tests/build-sites.test.mjs`. `sites/lostpain/` has zero forms, scripts, or payment links.

## 6. Pending Creative & Operational Follow-ups
- **Per-product social artwork (1200×630 OG cards)**: All surfaces currently use `https://postlain.com/assets/brand-p.png` as brand-safe fallback; replace per-surface `og:image` / `twitter:image` once bespoke cards are supplied by design.
- **Optimized icon variants**: `assets/brand-p.png` (1024×1024, ~150 KB) is reused for 28–52 px favicons/nav icons; generate sized PNG/WebP variants when assets are updated.
- **Historical D1 migration prefix**: `migrations/0002_postlain_devices.sql` and `migrations/0002_postlain_native_identity.sql` share prefix `0002_`; keep existing filenames untouched for applied D1 history and use strictly monotonic `0004_...` for future migrations.
- **Preview environment bindings**: `postlain-official-website` and `postlain-launcher-web` intentionally keep preview bindings empty so preview deployments fail closed without touching production D1/R2.

## 7. Recovery Procedures
- **Pages rollback**: Cloudflare Dashboard → Pages (`postlain-official-website` or `postlain-launcher-web`) → Deployments → Roll back, or `git revert` on `main`.
- **Finance Worker rollback**: Redeploy the previous `dist/finance/worker.mjs` build to `postlain-finance-download` (binding `FILES` → `postlain-finance-releases`).
- **D1 recovery**: Use Cloudflare D1 Time Travel bookmarks before any schema migration.
- **Android APK rollback**: Publish a newer signed corrective APK with higher `versionCode`.
