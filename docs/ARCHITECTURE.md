# POSTLAIN Web 2.0 — Production Architecture

Authoritative engineering map of `postlainmusic/postlain_official_website` (`main` branch).

## 1. Ownership & Design Boundary
- **Visual design & art direction** (layout, typography, tokens, motion, product presentation): owned by ChatGPT's Web 2.0 creative system — see [WEB_CREATIVE_DECISION_LOG.md](WEB_CREATIVE_DECISION_LOG.md).
- **Engineering foundation** (build system, Cloudflare topology, security headers, POSTLAIN ID, R2 downloads, shared headless primitives, SEO, WCAG 2.2 AA semantics, observability, testing): owned by this repository's engineering layer.

## 2. Production Topology

| Surface | Repo Source | Build Command / Output | Cloudflare Target | Custom Domain(s) | Functions / Runtime | Bindings |
|---|---|---|---|---|---|---|
| **POSTLAIN Main + About + Legal** | `index.html`, `sites/{about,privacy,terms}/`, `sites/main/artwork-worker.mjs`, `assets/*` | `node --test tests/*.test.mjs && node scripts/build.mjs main` → `dist/main` | Pages: `postlain-official-website` | `postlain.com`, `www.postlain.com` (`/`, `/about/`, `/privacy/`, `/terms/`) | `_worker.js` (`sites/main/artwork-worker.mjs`) + HTML `no-cache` headers | None required for static HTML; Worker fetches `/api/artwork/current` server-side |
| **POSTLAIN Launcher** | `sites/launcher/` | `node --test tests/*.test.mjs && node scripts/build.mjs launcher` → `dist/launcher` | Pages: `postlain-launcher-web` | `launcher.postlain.com` | `functions/index.js`, `functions/latest.json.js`, `functions/download/**`, `functions/api/releases.js` | R2 `POSTLAIN_RELEASES` (`postlain-official-downloads`) |
| **PostLain Artist** | `sites/artist/` | `node scripts/build.mjs artist` → `dist/artist` | Pages (artist surface) | `artist.postlain.com` | Static only (no on-site music playback) | None |
| **LOSTPAIN** | `sites/lostpain/` | `node scripts/build.mjs lostpain` → `dist/lostpain` | Worker: `postlain-lostpain-web` (drift: verify repo deploy alignment) | `lostpain.postlain.com` | Static only (zero scripts/forms/payments) | None |
| **POSTLAIN Life / Finance (private/family)** | `sites/finance/` | `node scripts/build.mjs finance` → `dist/finance/worker.mjs` | Worker: `postlain-finance-download` | `finance.postlain.com` | Single-module Worker (`sites/finance/worker.mjs`) | R2 `FILES` (`postlain-finance-releases`) |
| **POSTLAIN ID (infrastructure only)** | `sites/id/`, `functions/api/**` | Not built into `dist/main` | Backend APIs only (not a public marketing surface) | API routes under `functions/api/**` | Google OIDC + D1 | D1 `POSTLAIN_ID_DB` (`postlain-identity-production`), Env `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| **CV Portfolio** | `sites/cv/` | `cd sites/cv && npm run build` → `sites/cv/dist` | Pages: `postlain-cv-portfolio` | `cv.postlain.com` | Static (`esbuild` + `three` lazy bundle, ≤144 KiB gzip) | None |
| **Operations Sandbox** | `sandbox/` | Isolated local Node 22+ server (`127.0.0.1` only) | **Never deployed publicly** | Loopback only | `sandbox/server.mjs` + SQLite `sandbox/ledger.mjs` | Local ephemeral Bearer token |

## 3. Shared Web Platform Primitives
- **`assets/design-system.css`**: Shared font roles, spacing primitives, minimum 44px hit targets, focus rings, safe-area insets, reduced-motion, and forced-colors rules. Main and About also opt into `--creative-*` tokens.
- **`assets/platform.css` & `assets/platform.js`**: Headless View Transitions (`@view-transition`) and accessibility/visibility helpers. Excluded from `dist/main/` because Main currently uses its own `ecosystem.js` single-RAF scheduler; `dist/lostpain/` still consumes `platform.css`.
- **`lib/observability.mjs`**:
  - Structured JSON error logger (`logError`) with automatic redaction of tokens, secrets, cookies, passwords, emails, and private identity fields (`sanitizeDetails`).

## 4. Build Verification & Fail-Closed Guards
`scripts/build.mjs [main|launcher|artist|lostpain|finance|all]` fails closed on:
- Missing source files or referenced `/assets/...` paths.
- Unresolved `{{...}}` template tokens (outside intentional SSR tokens `{{VERSION}}` and `{{SIZE}}`).
- Invalid JSON-LD (`<script type="application/ld+json">`).
- Escaped literal `\n` in `robots.txt` / `sitemap.xml` or invalid `<urlset>` XML.
- Missing security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy`).
- Inline `'unsafe-inline'` styles in `dist/launcher` or `dist/finance/worker.mjs` (both pin exact SHA-256 style hashes in CSP).

## 5. Security, Identity & Distribution Boundaries
- **Security Headers**: All public surfaces send `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and strict CSP (`connect-src 'self';`, `img-src 'self' data: https://cdn-images.dzcdn.net;`).
- **POSTLAIN ID (infrastructure)**:
  - Google OIDC with 256-bit `state`/`nonce`, PKCE `S256`, RS256 JWKS verification (rejecting `crit`/`jku`/`jwk`/`x5u` and stale `iat`), `__Host-` `Secure; HttpOnly; SameSite=Lax` cookies, HTTPS host & exact `Origin` checks on writes, streaming-safe `readJsonBody` byte-size caps, and automatic expired session pruning.
- **Dynamic Android Distribution**:
  - **Launcher (`launcher.postlain.com`)**: `lib/qualified-android.mjs` reads `catalog/v1/catalog.json` (`id === "postlain.apk"`) from R2 `postlain-official-downloads`, verifies object size & SHA-256, and falls back safely to the pinned release if the catalog is absent. `/` renders SSR version/size; `/download` streams the verified APK directly; `/latest.json`, `/api/releases`, and `/download/android/<sha256>.apk` remain active for updaters and CI.
  - **Life (`finance.postlain.com`)**: Private/family surface; reads `latest.apk` metadata from R2 `postlain-finance-releases`, serves SSR `/` with SHA-256-hashed CSP, `/latest.json`, `/download`, `/robots.txt`, and `/sitemap.xml`. Must not be linked or marketed on Main.
- **LOSTPAIN & Sandbox Separation**: `sandbox/` is excluded from all public builds and verified by `tests/build-sites.test.mjs`. `sites/lostpain/` has zero forms, scripts, or payment links.

## 6. Pending Creative & Operational Follow-ups
- **Per-product social artwork (1200×630 OG cards)**: Main, About, and Artist currently use `brand-p.png` as brand-safe fallback; replace per-surface `og:image` / `twitter:image` once bespoke cards are supplied by design.
- **Brand emblem optimization (completed 2026-12-24)**: Original `assets/brand-p.png` (1024×1024, protected) is preserved byte-for-byte; derived `assets/brand-p-64.webp` (1.4 KB) and `assets/brand-p-512.webp` (13.1 KB) are served with explicit `width`/`height` on Main, About, Privacy, and Terms.
- **Owner gates (content truth)**:
  - Official contact email (currently commented out on Main/About).
  - Real Launcher captures (Console landscape + Personal portrait).
  - Verified Artist release/archive inventory (confirm `Season of the Losts` 2025 metadata, TEVR/LUCIINGO links, artwork rights).
  - Stale cached legacy routes: verify `postlain.com/lostpain/` and `postlain.com/id/` clear after next Pages deployment (currently observed `200` with `s-maxage=604800`).
  - Align `lostpain.postlain.com` Worker deployment with repo `dist/lostpain` pipeline to remove drift.
- **Historical D1 migration prefix**: `migrations/0002_postlain_devices.sql` and `migrations/0002_postlain_native_identity.sql` share prefix `0002_`; keep existing filenames untouched for applied D1 history and use strictly monotonic `0004_...` for future migrations.
- **Preview environment bindings**: `postlain-official-website` and `postlain-launcher-web` intentionally keep preview bindings empty so preview deployments fail closed without touching production D1/R2.

## 7. Recovery Procedures
- **Pages rollback**: Cloudflare Dashboard → Pages (`postlain-official-website` or `postlain-launcher-web`) → Deployments → Roll back, or `git revert` on `main`.
- **Finance Worker rollback**: Redeploy the previous `dist/finance/worker.mjs` build to `postlain-finance-download` (binding `FILES` → `postlain-finance-releases`).
- **D1 recovery**: Use Cloudflare D1 Time Travel bookmarks before any schema migration.
- **Android APK rollback**: Publish a newer signed corrective APK with higher `versionCode`.
