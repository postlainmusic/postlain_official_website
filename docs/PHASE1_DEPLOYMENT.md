# Phase 1 deployment contract (source + staging Pages projects)

The two deploy targets share one public repository but have independent build outputs.

| Target | Cloudflare Pages project (proposed) | Build command | Output | Domain |
|---|---|---|---|---|
| Ecosystem | postlain-web | node scripts/build.mjs main | dist/main | postlain.com |
| Launcher | postlain-launcher-web | node scripts/build.mjs launcher | dist/launcher | launcher.postlain.com |

For each Pages project set repository=postlainmusic/postlain_official_website, branch=main, root=/, Node.js 22+, functions directory repo root functions/. Shared /api/releases is one module sourced from lib/release-catalog.mjs and used by both projects. Configure the actual Cloudflare projects, domains, certificate and permission boundaries separately after a DNS and dependency inventory. Pages Functions is a temporary lightweight Workers runtime, not yet an independent dedicated Worker per site as long-term blueprint targets. Do not delete old Pages, Workers, buckets, DNS or mail until backup and explicit destruction approval.

Release algorithm: public releases from postlainmusic/postlain_launcher are filtered by strict tag/channel, asset name/label, GH release download URL, size and GH SHA-256 digest. Explicit approved stable wins over newest developer preview. Existing release postlain-dev-257b90bcce52 has asset.name=app-debug.apk and branded asset.label; this compatibility path is intentional. Raw CI artifacts are NOT directly distributed. Signed stable promotion is NOT implemented. Until authorized release signing and physical-device acceptance, public offerings are developer previews only.

Test locally with \`node --test tests/*.test.mjs\` and \`node scripts/build.mjs all\`. Before going live verify CSP, accessibility, mobile layout, routing /download, a real /api/releases response, integrity checks, HTTPS and actual DNS. No automation or CI was created in the website repo.

No live billing, auth, R2 upload, API secrets, donations or admin service in Phase 1 static site. POSTLAIN ID and entitlement contracts will be implemented separately from public download. Preserve the existing deployed portfolio until the new site is verified.

## Verified Cloudflare staging configuration, 2026-12-03
- Existing `postlain-official-website` Pages project build config changed to `node scripts/build.mjs main` -> `dist/main`; no apex custom domain switched.
- New `postlain-launcher-web` Pages project created from same GitHub repository/main, independently building `node scripts/build.mjs launcher` -> `dist/launcher`; no launcher custom hostname attached.
- These non-destructive staging changes do not prove that latest builds passed or `/api/releases` is reachable. Inspect actual Pages deployment jobs and smoke-test both before attaching DNS.
- Existing `postlain.com` still points to the historical `postlain` Pages project, and legacy Pages/Workers/email/R2 are untouched.

## Launcher custom hostname registration
- Pages domain `launcher.postlain.com` registered against `postlain-launcher-web` and Cloudflare DNS CNAME created (`launcher.postlain.com` -> `postlain-launcher-web.pages.dev`, proxied). Status observed `pending`; certificate and end-to-end HTTP validation remain open.
- Legacy apex `postlain.com` retains its existing Pages project. No Workers, Pages, R2, mailbox or old DNS were deleted.
