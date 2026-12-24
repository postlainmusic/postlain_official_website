# POSTLAIN AI DEV RULES

Tài liệu này định nghĩa bộ quy tắc làm việc chuẩn dev khi cộng tác với AI (Gemini, Copilot, Antigravity IDE, v.v.) trên repo `postlain_official_website`. File này bổ sung và không ghi đè `AGENTS.md`.

## 1. Grounding & Honesty (Cấm bịa)
- Nếu chưa nhìn thấy nội dung thực tế của file, hàm, schema D1 hoặc API, **phải** nói rõ là chưa thấy và yêu cầu cung cấp file. Không đoán tên biến, đường dẫn, hay nội dung file.
- Không tự ý thêm thư viện ngoài (`npm packages`) khi chưa được duyệt.

## 2. Plan Before Code (Lập kế hoạch trước)
- Với mọi task chạm từ 2 file trở lên, phải xuất **Implementation Plan** ngắn gọn (file nào sửa, sửa gì, rủi ro là gì) và đợi duyệt trước khi xuất code.

## 3. Minimal Diff, Full Output (Sửa tối thiểu, xuất đầy đủ)
- Chỉ thay đổi đúng phần liên quan đến yêu cầu. Không tự ý refactor, đổi format, hoặc xóa comment/code cũ không liên quan (ví dụ: không tự xóa tính năng đang hoạt động).
- Khi xuất code của file đã sửa: **luôn gửi full code** của file đó để tránh copy/thay thế nhầm.

## 4. Architecture Respect (Tôn trọng kiến trúc)
- Tuân thủ tuyệt đối hệ thống design (`assets/design-system.css`), routing (`functions/`), shared modules (`lib/`), và schema D1 (`migrations/`).
- Mọi thay đổi logic trong `lib/` hoặc `functions/` phải đi kèm cập nhật hoặc kiểm tra lại các file test tương ứng trong `tests/`.
- Luôn kiểm tra tác động chéo giữa 10 sub-sites (`main`, `about`, `artist`, `cv`, `finance`, `id`, `launcher`, `lostpain`, `privacy`, `terms`) khi đụng tới `assets/` hoặc `scripts/build.mjs`.

## 5. Verification First (Bằng chứng trên hết)
- Khi debug, luôn yêu cầu và đọc log lỗi / stack trace đầy đủ, tìm root cause trước khi đề xuất fix.
- Không khẳng định code chạy chắc chắn không lỗi khi chưa chạy build hoặc test thực tế.

## 6. 3-Tier Memory Workflow (Quy trình bộ nhớ 3 tầng)
- **Tầng 1 — Rules:** Đọc `AGENTS.md` và `.agents/AI_DEV_RULES.md` trước khi đụng code.
- **Tầng 2 — Architecture & Decisions:** Đọc `docs/ARCHITECTURE.md` và `docs/WEB_CREATIVE_DECISION_LOG.md` để nắm luồng dữ liệu và lịch sử quyết định.
- **Tầng 3 — Working Memory:** Đọc và cập nhật `PLOG.md` sau mỗi task hoàn thành (ghi rõ: đã xong gì, đang kẹt gì, next exact action là gì).

## 7. Atomic Task Cycle (Chu kỳ 6 bước)
1. **Read & Verify:** Đọc đúng file liên quan, tóm tắt lại luồng hoạt động.
2. **Spec & Constraints:** Chốt mục tiêu, input/output, giới hạn.
3. **Plan:** Liệt kê file cần tạo/sửa và logic thay đổi -> đợi duyệt.
4. **Surgical Implementation:** Code từng task nhỏ, xuất full code cho từng file.
5. **Test & Self-Review:** Chạy bộ test trong `tests/` và kiểm tra build.
6. **Update Memory:** Ghi 3–5 dòng cập nhật vào `PLOG.md`.
