# POSTLAIN website change log

## 2026-12-03 18:18 | Ecosystem blueprint
Added shared ecosystem specification and documentation map. Documentation only; no source or deployment configuration changes. Commit recorded in Git history.

## 2026-12-03 | Phase 1 web source foundations
Split deployable static outputs for official main and Launcher public website/download; reuse brand asset, release metadata selector and Pages function. Fixed real GitHub developer APK asset-name mismatch, made stable fail closed, added Node tests and build command plus deployment contract. Documentation and web-only change; Cloudflare deployment, real domain and runtime checks: NOT RUN.

## 2026-12-03 | Phase 1 independent Pages staging
Verified non-destructive Cloudflare config: existing official preview project builds dist/main, newly created Launcher preview project builds dist/launcher from this monorepo. Commit updates deployment instructions and triggers staging build. No apex, launcher DNS or email changes; build/runtime status checked separately.

## 2026-12-03 | Phase 1 Launcher hostname
Registered launcher.postlain.com for newly deployed Launcher Pages project and created proxied CNAME without changing existing apex, mail or other services. Pages deploy success verified; custom-domain validation was pending. Documentation/status update only.
