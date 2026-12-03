# POSTLAIN Official Website

Official public website for the POSTLAIN ecosystem and verified software downloads.

**Domain:** https://postlain.com (Cloudflare zone). The previous portfolio project `postlain` stays intact for rollback and historical content.

## Ownership and deployment
- Source: this repository, branch `main`.
- Hosting: Cloudflare Pages project `postlain-official-website` (GitHub integration when authorized).
- Long-lived downloads: Cloudflare R2 bucket `postlain-official-downloads` (not reused from music or runtime data).
- Developer builds are labelled **preview** until validated on hardware.
- Download links are populated from actual public GitHub Release assets; never link users to expiring CI artifacts as permanent downloads.
- Do not publish a file without a version, verified GitHub release and SHA-256 information.
- Official site content can evolve without coupling to Launcher native code.

## Security / release
No API tokens or signing keys belong in this repository. HTTPS only, no third-party trackers. Never automatically redirect visitors to unsigned or unverified binaries. Release hashes should come from the actual packaged APK, not the ZIP artifact.
