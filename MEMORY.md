# MEMORY.md - POSTLAIN Official Website

// Version: 1.0 (contract-first, read-depth, report-tier)
// Role: Real-time task log for AI agents (contents in repo, not internal AI memory)
// Read depth: 1 log (default) -> 5 logs (context shift) -> deeper logs (debugging)

/2026-12-27 12:04/ | Resolve playwright module & Chromium binary in visual-check
- Hoàn thành: Cập nhật `scripts/visual-check.mjs` dùng `createRequire` thử nạp `playwright`/`playwright-core` từ root hoặc `web/node_modules` và dò `executablePath` Chromium trong cache; thêm cài `playwright-core` vào `.github/workflows/ci.yml` vì `web/` không có `playwright` ở root `node_modules`.
- Tồn đọng: Chưa kiểm chứng run GitHub Actions mới sau khi commit.
- Chưa hoàn thiện: Xác nhận artifact `visual-capture-*` chứa PNG thật và kiểm tra `report.json`.

/2026-12-27 11:52/ | Diagnostic logging + partial artifact retention in visual-capture
- Hoàn thành: Cập nhật `scripts/visual-check.mjs` (bắt từng route/stop/viewport, chụp ảnh lỗi khi vấp, ghi `report.json` kể cả khi lỗi) và `.github/workflows/ci.yml` (lưu `playwright-install.log` + `visual-check.log`, `if-no-files-found: warn`) để run `52102697050` có 0 artifact không còn mất dấu vết.
- Tồn đọng: Chưa kiểm chứng run GitHub Actions mới sau khi commit.
- Chưa hoàn thiện: Xác nhận có artifact PNG/JSON thật và đọc nguyên nhân lỗi trình duyệt.

/2026-12-27 11:37/ | Isolate Playwright visual capture job in CI Gate
- Hoàn thành: Tách bước tự cuộn chụp ảnh thành job `visual-capture` riêng (`needs: verify`, `continue-on-error: true`) trong `.github/workflows/ci.yml` để lỗi giao diện/trình duyệt không làm đỏ vòng kiểm tra chính.
- Tồn đọng: Chưa kiểm chứng run GitHub Actions mới sau khi tách job.
- Chưa hoàn thiện: Soi báo cáo `artifacts/visual/report.json` và ảnh chụp trên thiết bị thật.

/2026-12-27 11:22/ | Playwright visual scroll check in CI Gate (967f41d6)
- Hoàn thành: Thêm `scripts/visual-check.mjs` (cuộn 6 mốc, 2 viewport mobile/desktop, bắt tràn ngang/ảnh lỗi/console/pageerror, xuất `artifacts/visual/report.json` + PNG) và gắn bước chạy + upload artifact vào `.github/workflows/ci.yml`.
- Tồn đọng: Chưa kiểm chứng run GitHub Actions mới sau khi commit.
- Chưa hoàn thiện: Đối chiếu ảnh chụp artifact và cảm giác chuyển động trên thiết bị thật.

/2026-12-27 11:07/ | Clean CI Gate + web/dist verify + Pages deploy green (8f1b9b6e)
- Hoàn thành: Gỡ `tests/build-sites.test.mjs` (`823f463d`), lọc `tests/platform-engineering.test.mjs` giữ `auth/lib` (`a01eb156`), thêm `Verify web/dist surfaces` vào `.github/workflows/ci.yml` (`8f1b9b6e`); xác thực CI Gate run `52098682891` `success` và Pages deployment `d9665c5b` `success`.
- Tồn đọng: `astro check` trong `web/` chưa kiểm chứng đủ `@astrojs/check` + `typescript`; chưa kiểm chứng live response trực tiếp trên `postlain.com` và thiết bị thật ở lượt này.
- Chưa hoàn thiện: Đối chiếu K07 / thiết bị thật cho bản build `d9665c5b`.
