# POSTLAIN Official Website

Official public website for the POSTLAIN ecosystem and verified software downloads.

**Domain:** https://postlain.com (Cloudflare zone). The previous portfolio project `postlain` stays intact for rollback and historical content.

## Ownership and deployment
- Source: this repository, branch `main`.
- Hosting: Cloudflare Pages project `postlain-official-website` (GitHub integration when authorized).
- Long-lived downloads: Cloudflare R2 bucket `postlain-official-downloads` (not reused from music or runtime data).
- Developer builds are labelled **preview** until validated on hardware.
- Signed Android releases use the approved digest in `lib/qualified-android.mjs`. Legacy debug links still use the OIDC upload path. Never expose private GitHub links or expiring CI artifacts.
- Do not publish a file without a version, verified GitHub release and SHA-256 information.
- Official site content can evolve without coupling to Launcher native code.

## Security / release
No API tokens or signing keys belong in this repository. HTTPS only, no third-party trackers. Never automatically redirect visitors to unsigned or unverified binaries. Release hashes should come from the actual packaged APK, not the ZIP artifact.

## Phase 1 source deliverables (not live deployment)

- Ecosystem build: `node scripts/build.mjs main` -> `dist/main`.
- Independent Launcher build: `node scripts/build.mjs launcher` -> `dist/launcher`, includes `/download`.
- Tests: `node --test tests/*.test.mjs`. Requires Node.js 22+; no third-party npm dependencies.
- Release selection uses the approved entry in `lib/qualified-android.mjs` for the download route and `/api/releases`. The older debug API cannot select a stable release.
- See [Phase 1 deployment contract](docs/PHASE1_DEPLOYMENT.md) for Cloudflare configuration; no claim of created/deployed projects or signed stable artifacts.

## Staging Pages configuration verified (2026-12-03)

GitHub-connected Pages projects: `postlain-official-website` builds `dist/main`, `postlain-launcher-web` builds `dist/launcher`. Custom domains are NOT attached to the new projects. Deploy success and runtime checks must be verified separately; `postlain.com` still targets the legacy site.

## Custom domain rollout
`launcher.postlain.com` now has a Pages custom-domain registration and CNAME, but domain validation/certificate activation was still pending at last inspection. `postlain.com` remains on the legacy project. Preview Pages deployments for both site outputs succeeded at commit d450deda27158695bd561a6a7cdd2df58e41a012. HTTP runtime smoke tests not completed from the tools environment.

## Current deployment state (2026-12-03)
The custom domain postlain.com has been migrated to Cloudflare Pages project postlain-official-website with active Pages validation; launcher.postlain.com is active. The private GitHub repo cannot serve anonymous release assets. The verified release catalog now reads R2 and shows unavailable before successful publication. downloads.postlain.com may require final TLS activation and an actual uploaded APK. See docs/PHASE1_DEPLOYMENT.md. Previous staging descriptions above are historical and superseded by this section.

## Official Android distribution

The authorized Android release channel uses the same immutable R2 object as the signed OTA catalog. Match the package, version, commit, certificate, byte size and SHA-256 to the successful runtime and release jobs. Pin the record and stable object key in `lib/qualified-android.mjs`. Preserve the previous direct link. Run `node --test tests/*.test.mjs`, deploy and compare both download paths against the signed APK. Production GET verifies the digest before responding. From the repository root, run `node scripts/verify-live-android.mjs` (requires curl) to compare the live download button, release API, and downloaded APK bytes against the pinned approval. This does not replace APK signature, runtime, or device qualification. An Android rollback requires a newer signed corrective build.

Channel selection is separate from physical device validation. Keep `device_validated` false until physical evidence exists. This Android release does not enable paid services or change the Windows roadmap.

The public build includes a Vietnamese information page at /lostpain/. Build the separate static target with `node scripts/build.mjs lostpain`. The contacts migration is separate from deployment and requires a backed-up identity environment. Local operations and accounting simulations are isolated from public hosting. See [sandbox guide](sandbox/README.md). Test with Node 24 and `node --test tests/*.mjs`.
