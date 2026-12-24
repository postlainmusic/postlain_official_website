# MASTER PLAN — Full Rebuild `postlain_official_website`

Bản kế hoạch tổng thể đập bỏ và xây mới toàn bộ `Main` cùng 4 sub-web (`/launcher/`, `/artist/`, `/about/`, `/lostpain/` + `/404`) theo chuẩn Awwwards WOTY/SOTY, tối ưu cho Android tầm trung (Helio G99/G100, Mali-G57 MC2), chống AI slop, và gom thành **5 phase** gọn gàng để triển khai từng bước không bị quá tải.

---

## 1. Phạm vi & Ranh giới Kiến trúc

### Trong phạm vi (Full Rebuild)
| Route | Concept | Tông nền | Vai trò cốt lõi |
| :--- | :--- | :--- | :--- |
| `/` (`Main`) | **The Switchboard** | `#141312` → `#dedad0` | 3 nhóm liền mạch: Opening, Spatial Depth Dock (không nhãn thô), Continuous Paper Threshold |
| `/launcher/` | **The Console Deck** | `#121314` | Máy chơi game mô phỏng tương tác (`Console` ngang ↔ `Personal` dọc) + `Tactile Cartridge` tải APK từ R2 |
| `/artist/` | **The Listening Room** | `#141312` + Color Bleed | Phòng nghe tối theo mạch **TEVR → LUCIINGO → POSTLAIN**, nền nhuộm sắc độ trầm từ artwork |
| `/about/` | **The Living Archive** | `#dedad0` (mực `#1c1b18`) | Cuốn sổ tay mở reading-first, sticky timeline index & ghi chú ngữ cảnh tại chỗ |
| `/lostpain/` | **The Open Ledger** | `#0f1011` | Sổ cái mở brutalist 1px, chuyển động cơ học `tabular-nums`, bảng đối soát 5 cột |
| `/404` | **Void Fallback** | `#080808` | Trang lạc hướng đồng bộ `Curtain Engine`, dẫn gọn về `/` |

### Tách biệt ngoài đợt rebuild này
- **`POSTLAIN Life / Finance`:** Giữ tách riêng, không đưa lên `Main` hay menu public.
- **`/id/` (`POSTLAIN ID`):** Giữ nguyên trạng thái đang phát triển (khi chưa gắn `GOOGLE_CLIENT_SECRET`), không đưa vào Switchboard của `Main`.
- **`/cv/`:** Giữ độc lập (tận dụng kinh nghiệm lazy-load kiểu `orbit.mjs` khi cần).

---

## 2. Cấu trúc File mục tiêu

```text
postlain_official_website/
├── index.html                      # Main (3 nhóm)
├── 404.html                        # Void fallback
├── assets/
│   ├── core/
│   │   ├── tokens.css              # Palette, typography, spacing, easing, hairline, z-index
│   │   ├── reset.css               # Reset sạch, bảo vệ dấu tiếng Việt, focus-visible
│   │   ├── curtain.css             # Màn đen POSTLAIN + scatter/assemble vectors
│   │   ├── curtain.js              # Global Transition Engine (5-state machine + bfcache)
│   │   ├── ambient.js              # Ambient Canvas nhẹ (grain + pointer/scroll light field)
│   │   └── i18n.js                 # VI/EN Transcreation engine (no reload, localStorage + ?lang=)
│   ├── pages/
│   │   ├── main.css / main.js      # Spatial Depth Dock, Magnetic Pill, Paper Threshold
│   │   ├── launcher.css / .js      # Console/Personal FLIP morph + Tactile Cartridge R2
│   │   ├── artist.css / .js        # Listening Room + color bleed + living waveform line
│   │   ├── about.css / .js         # Living Archive + sticky margin index + reading hairline
│   │   └── lostpain.css / .js      # Open Ledger + mechanical number lock + 5-column table
│   └── data/
│       ├── i18n.main.json          # Copy VI & EN bản địa cho Main
│       ├── i18n.launcher.json      # Copy VI & EN + metadata bản build ARM64/SHA-256
│       ├── i18n.artist.json        # Copy VI & EN + danh mục phát hành TEVR/LUCIINGO/POSTLAIN
│       ├── i18n.about.json         # Copy VI & EN + mốc thời gian & ghi chú mở rộng
│       └── i18n.lostpain.json      # Copy VI & EN + cấu trúc 96/4/6 & kỳ đối soát 5 cột
├── sites/
│   ├── launcher/index.html
│   ├── artist/index.html
│   ├── about/index.html
│   └── lostpain/index.html
├── functions/                      # Cloudflare Pages Functions / Workers (API thật R2/D1)
└── migrations/                     # Rà soát & đánh số lại dứt điểm mọi file trùng (vd: 0002_)
```

### Ngân sách kỹ thuật
- Vanilla HTML/CSS/ESM, không nhồi framework hay thư viện 3D nặng.
- JS lõi dùng chung (`curtain.js` + `ambient.js` + `i18n.js`) giữ gọn dưới ~20KB gzip; JS mỗi trang con dưới ~15KB gzip.
- Mục tiêu ~60fps ổn định trên Android tầm trung (Helio G99/G100, Mali-G57 MC2).

---

## 3. Design System, Motion & Quy chuẩn Chống AI Slop

### Palette & Typography (`assets/core/tokens.css`)
- **Dark:** `--bg-void: #080808`, `--bg-dark: #141312`, `--bg-elevated: #1c1a18`, `--bg-deck: #121314`, `--bg-ledger: #0f1011`
- **Paper:** `--bg-paper: #dedad0`, `--ink-paper: #1c1b18`, `--line-paper: rgba(28, 27, 24, 0.18)`
- **Mực & Hairline:** `--ink-light: #f2efe9`, `--ink-muted: rgba(242, 239, 233, 0.56)`, `--line-dark: rgba(255, 255, 255, 0.08)`
- **Fonts:** `Montserrat` (display, tracking âm), `Cormorant Garamond` (italic editorial), `JetBrains Mono` (`tabular-nums`)
- **Easing:** `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)` và `--ease-match-cut: cubic-bezier(0.76, 0, 0.24, 1)`

### Quy tắc bắt buộc
- **Chống AI Slop:** Không bento grid, không card bo góc SaaS, không glow/neon, không mockup điện thoại CSS rỗng, không icon/emoji trang trí vô nghĩa.
- **Tiếng Việt:** Giữ `line-height` display tối thiểu `1.04–1.08`, tránh `overflow: hidden` cắt sát dấu mũ (`Ầ`, `Ể`, `Ộ`, `Ứ`).
- **Song ngữ `VI / EN`:** Tiếng Việt là chính; tiếng Anh viết lại bản địa (transcreation), không dịch word-by-word. Đồng bộ qua `localStorage` (`postlain_lang`) và query `?lang=vi|en`.
- **Giọng văn public:** Trung tính, đầm, trưởng thành, nói ít hiểu nhiều. Không xưng `tao/mày` trên HTML, không dùng từ cấm (*empower, elevate, seamless, next-generation, holistic, nâng tầm, đột phá, hệ sinh thái toàn diện*).
- **Cảm ứng & Con trỏ:** Bọc `:hover` / pointer tracking trong `@media (hover: hover) and (pointer: fine)`; vùng chạm mobile tối thiểu `44×44px` với phản hồi `scale(0.985)`.

---

## 4. Lộ trình 5 Phase Thực thi (Chống quá tải)

| Phase | Tên Phase | Đầu ra chính | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Core Foundation & Repo Cleanup** | Rà soát repo (dọn migration trùng `0002_`, bỏ hardcode worker), tạo `tokens.css`, `reset.css`, `curtain.css`, `curtain.js` (5-state machine + silent preload + bfcache + safety timeout 2.8s), `ambient.js`, `i18n.js`, và `404.html`. | Chưa bắt đầu |
| **Phase 2** | **`Main` Full Rebuild (`/`)** | `index.html`, `main.css`, `main.js`, `i18n.main.json`: Opening (`POSTLAIN` + định danh gọn + `VI/EN`), Spatial Depth Dock + Magnetic Pill không nhãn thô, Continuous Paper Threshold (`#141312` → `#dedad0`). | Chưa bắt đầu |
| **Phase 3** | **`/launcher/` Full Rebuild** | `sites/launcher/index.html`, `launcher.css`, `launcher.js`, `i18n.launcher.json`: máy chơi game mô phỏng tương tác (`Console` ngang ↔ `Personal` dọc bằng FLIP), điều khiển phím mũi tên / `A` `D` / vuốt, và `Tactile Cartridge` tải APK từ R2 (`ARM64` + `SHA-256` + progress bar trên viền 1px). | Chưa bắt đầu |
| **Phase 4** | **`/artist/`, `/about/`, `/lostpain/` Full Rebuild** | `/artist/` (Listening Room, color bleed từ artwork, mạch TEVR → LUCIINGO → POSTLAIN), `/about/` (Living Archive `#dedad0`, sticky timeline index, ghi chú mở rộng tại chỗ), `/lostpain/` (Open Ledger 1px brutalist, `tabular-nums`, 96%/4%, dự phòng 6% mỗi giao dịch & hàng năm, bảng đối soát 5 cột). | Chưa bắt đầu |
| **Phase 5** | **QA, Performance & Anti-Slop Pass** | Kiểm tra ~60fps trên Android tầm trung, CLS gần `0`, không cắt dấu tiếng Việt (360px–430px), test deep link, Back/Forward (`bfcache`), `prefers-reduced-motion`, Swap Test copy `VI/EN`, và dọn sạch code thừa. | Chưa bắt đầu |

---

## 5. Tiêu chí nghiệm thu (Phase 5)
- Mọi chuyển trang nội bộ đi qua **Curtain Engine** mượt, không kẹt màn đen khi mạng chậm hoặc bấm Back/Forward.
- `Console ↔ Personal` ở `/launcher/` morph bằng FLIP mượt, `Tactile Cartridge` hiển thị đúng trạng thái `PREPARING → STREAMING → DONE`.
- Không còn từ cấm AI slop, không xưng `tao/mày` trên HTML, và không có dấu tiếng Việt bị cắt trên màn hình 360px–430px.
- Dữ liệu `/artist/`, `/launcher/`, `/lostpain/` bám sát sự thật; chưa có kỳ đối soát mới thì hiển thị trạng thái chờ công bố, không bịa số mẫu.
