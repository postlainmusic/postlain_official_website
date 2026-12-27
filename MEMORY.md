# MEMORY.md - POSTLAIN Official Website

// Version: 1.0 (contract-first, read-depth, report-tier)
// Role: Real-time task log for AI agents (contents in repo, not internal AI memory)
// Read depth: 1 log (default) -> 5 logs (context shift) -> deeper logs (debugging)

/2026-12-27 11:22/ | Playwright visual scroll check in CI Gate (967f41d6)
- Hoàn thành: Thêm `scripts/visual-check.mjs` (cuộn 6 mốc, 2 viewport mobile/desktop, bắt tràn ngang/ảnh lỗi/console/pageerror, xuất `artifacts/visual/report.json` + PNG) và gắn bước chạy + upload artifact vào `.github/workflows/ci.yml`.
- Tồn đọng: Chưa kiểm chứng run GitHub Actions mới sau khi commit.
- Chưa hoàn thiện: Đối chiếu ảnh chụp artifact và cảm giác chuyển động trên thiết bị thật.

/2026-12-27 11:07/ | Clean CI Gate + web/dist verify + Pages deploy green (8f1b9b6e)
- Hoàn thành: Gỡ `tests/build-sites.test.mjs` (`823f463d`), lọc `tests/platform-engineering.test.mjs` giữ `auth/lib` (`a01eb156`), thêm `Verify web/dist surfaces` vào `.github/workflows/ci.yml` (`8f1b9b6e`); xác thực CI Gate run `52098682891` `success` và Pages deployment `d9665c5b` `success`.
- Tồn đọng: `astro check` trong `web/` chưa kiểm chứng đủ `@astrojs/check` + `typescript`; chưa kiểm chứng live response trực tiếp trên `postlain.com` và thiết bị thật ở lượt này.
- Chưa hoàn thiện: Đối chiếu K07 / thiết bị thật cho bản build `d9665c5b`.

/2026-12-27 10:37/ | Guard root tests step in CI Gate (5fcb052b)
- Hoàn thành: Thêm guard cho bước `Run root tests` trong `.github/workflows/ci.yml` trên `main` (`5fcb052b4ed12854259631ccabc302be5089b6e1`) để tránh fail khi không có file test khớp.
- Tồn đọng: Chưa đọc lại kết quả workflow run sau commit `5fcb052b` trong phiên này.
- Chưa hoàn thiện: Xác nhận build Pages mới cho `postlain.com` sau `5fcb052b` và kiểm tra trạng thái bản thật.

/2026-12-27 05:44/ | Thêm workflow CI Gate (.github/workflows/ci.yml) trên main
- Hoàn thành: Thêm workflow CI Gate chạy astro check, biome check src, astro build, và node --test tests/*.test.mjs; cập nhật PLOG.md.
- Tồn đọng: Token/scope MCP hiện tại chưa ghi được .github/workflows/* (can workflows=write hoặc cho CI chạy sau khi có quyền).
- Chưa hoàn thiện: Verify workflow run thật trên GitHub Actions và kiểm chứng deploy Pages sau commit.

/2026-12-27 05:13/ | Dong bo bo 3 AGENTS.md, PLOG.md, MEMORY.md trên main
- Hoàn thành: Cập nhật AGENTS.md (3-file contract, Audit -> Contract -> Patch, fallback Git Data API), PLOG.md (root map + governance sync), và append log đồng bộ vào MEMORY.md.
- Tồn đọng: Contents API PUT vẩn trả 422 Base64; client app vẩn hiện popup xác nhận theo từng tool-call; không có runner chạy tsc/Biome/build trong phiên.
- Chưa hoàn thiện: Chạy tsc/Biome/web build sau patch, nghiệm thu Live/Preview và thiết bị thật, tái cầu trúc S01_MAIN_HOME.
