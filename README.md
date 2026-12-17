# POSTLAIN Official Website

Official public website for the POSTLAIN ecosystem and verified software downloads.

**Domain:** https://postlain.com (Cloudflare zone). The previous portfolio project `postlain` stays intact for rollback and historical content.

## Ownership and deployment
- Source: this repository, branch `main`.
- Hosting: Cloudflare Pages project `postlain-official-website` (GitHub integration when authorized).
- Long-lived downloads: Cloudflare R2 bucket `postlain-official-downloads` (not reused from music or runtime data).
- Developer builds are labelled **preview** until validated on hardware.
- Release-signed Android previews use the approved digest in `lib/qualified-android.mjs`. Legacy debug links still use the OIDC upload path. Never expose private GitHub links or expiring CI artifacts.
- Do not publish a file without a version, verified GitHub release and SHA-256 information.
- Official site content can evolve without coupling to Launcher native code.

## Security / release
No API tokens or signing keys belong in this repository. HTTPS only, no third-party trackers. Never automatically redirect visitors to unsigned or unverified binaries. Release hashes should come from the actual packaged APK, not the ZIP artifact.

## Phase 1 source deliverables (not live deployment)

- Ecosystem build: `node scripts/build.mjs main` -> `dist/main`.
- Independent Launcher build: `node scripts/build.mjs launcher` -> `dist/launcher`, includes `/download`.
- Tests: `node --test tests/*.test.mjs`. Requires Node.js 22+; no third-party npm dependencies.
- Release selection: `lib/release-catalog.mjs`, shared Pages Functions endpoint `/api/releases`, explicit debug preview; stable is blocked without manual approval metadata and validated asset.
- See [Phase 1 deployment contract](docs/PHASE1_DEPLOYMENT.md) for Cloudflare configuration; no claim of created/deployed projects or signed stable artifacts.

## Staging Pages configuration verified (2026-12-03)

GitHub-connected Pages projects: `postlain-official-website` builds `dist/main`, `postlain-launcher-web` builds `dist/launcher`. Custom domains are NOT attached to the new projects. Deploy success and runtime checks must be verified separately; `postlain.com` still targets the legacy site.

## Custom domain rollout
`launcher.postlain.com` now has a Pages custom-domain registration and CNAME, but domain validation/certificate activation was still pending at last inspection. `postlain.com` remains on the legacy project. Preview Pages deployments for both site outputs succeeded at commit d450deda27158695bd561a6a7cdd2df58e41a012. HTTP runtime smoke tests not completed from the tools environment.

## Current deployment state (2026-12-03)
The custom domain postlain.com has been migrated to Cloudflare Pages project postlain-official-website with active Pages validation; launcher.postlain.com is active. The private GitHub repo cannot serve anonymous release assets. The verified release catalog now reads R2 and shows unavailable before successful publication. downloads.postlain.com may require final TLS activation and an actual uploaded APK. See docs/PHASE1_DEPLOYMENT.md. Previous staging descriptions above are historical and superseded by this section.

## Signed Android web preview

The launcher release workflow stages a signed APK under `web/android/<sha256>.apk` when both `[web-preview]` and `[apk-only]` are present. This leaves the OTA pointer unchanged. Before selecting a new build, match the commit, package, version, release certificate, byte size and digest to the workflow artifact and confirm that the Android runtime job passed on that commit. Update the approved record in `lib/qualified-android.mjs` and run `node --test tests/*.test.mjs`. The metadata API and download page share this record. GET checks the full digest before returning APK bytes. Roll back by restoring the previous approved record while its object is retained.
