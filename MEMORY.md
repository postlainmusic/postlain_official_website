# MEMORY.md - POSTLAIN Official Website

// Version: 1.0 (contract-first, read-depth, report-tier)
// Role: Real-time task log for AI agents (contents in repo, not internal AI memory)
// Read depth: 1 log (default) -> 5 logs (context shift) -> deeper logs (debugging)

/2026-12-27 10:37/ | Guard root tests step in CI Gate (5fcb052b)
- Hoàn thành: Thêm guard cho bước `Run root tests` trong `.github/workflows/ci.yml` trên `main` (`5fcb052b4ed12854259631ccabc302be5089b6e1`) để tránh fail khi không có file test khớp.
- Tồn đọng: Chưa đọc lại kết quả workflow run sau commit `5fcb052b` trong phiên này.
- Chưa hoàn thiện: Xác nhận build Pages mới cho `postlain.com` sau `5fcb052b` và kiểm tra thiết bị thật.

/2026-12-27 05:44/ | Them workflow CI Gate (.github/workflows/ci.yml) tren main
- Hoan thanh: Them workflow CI Gate chay astro check, biome check src, astro build, va node --test tests/*.test.mjs; cap nhat PLOG.md.
- Ton dong: Token/scope MCP hien tai chua ghi duoc .github/workflows/* (can workflows=write hoac cho CI chay sau khi co quyen).
- Chua hoan thien: Verify workflow run that tren GitHub Actions va kiem chung deploy Pages sau commit.

/2026-12-27 05:13/ | Dong bo bo 3 AGENTS.md, PLOG.md, MEMORY.md tren main
- Hoan thanh: Cap nhat AGENTS.md (3-file contract, Audit -> Contract -> Patch, fallback Git Data API), PLOG.md (root map + governance sync), va append log dong bo vao MEMORY.md.
- Ton dong: Contents API PUT van tra 422 Base64; client app van hien popup xac nhan theo tung tool-call; khong co runner chay tsc/Biome/build trong phien.
- Chua hoan thien: Chay tsc/Biome/web build sau patch, nghiem thu Live/Preview va thiet bi that, tai cau truc S01_MAIN_HOME.

/2026-12-27 05:02/ | Chot bo 3 AGENTS.md, PLOG.md, MEMORY.md va rule chong bia
- Hoan thanh: Audit repo, xac nhan main 4457fcfb96a4e1a9b36ad89b4a51fe0b0a6d9726, xac nhan quyen ghi contents=write.
- Ton dong: Contents API PUT tra 422 Base64; commit qua Git Data API.
- Chua hoan thien: Tai cau truc S01_MAIN_HOME, build/test runtime, nghiem thu thiet bi.
