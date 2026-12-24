# Ultimate Master Plan (v3.0 — Full Rebuild)
**Repository:** `postlainmusic/postlain_official_website`  
**Scope:** Đập bỏ và xây mới toàn bộ `Main` (`/`) cùng cả 4 sub-web (`/launcher/`, `/artist/`, `/about/`, `/lostpain/`) và `/404`.  
**Structure:** Chia thành **5 Phase** gọn để tránh quá tải khi triển khai.

---

## 1. Tuyên ngôn & Ranh giới hệ sinh thái (System Scope)

### 1.1 Trong phạm vi (Full Rebuild)
| Route | Tên / Concept | Tông nền | Vai trò cốt lõi |
| :--- | :--- | :--- | :--- |
| **`/`** | **Main — The Switchboard** | `#141312` → `#dedad0` | 3 nhóm liền mạch: Opening, Spatial Depth Dock (không nhãn thô), và Continuous Paper Threshold. |
| **`/launcher/`** | **The Console Deck** | `#121314` | Máy chơi game mô phỏng tương tác trực tiếp (`Console` ngang ↔ `Personal` dọc) + `Tactile Cartridge` tải APK từ R2. |
| **`/artist/`** | **The Listening Room** | `#141312` + Color Bleed | Phòng nghe tối theo mạch thật **TEVR → LUCIINGO → POSTLAIN**, nền nhuộm sắc độ trầm từ artwork. |
| **`/about/`** | **The Living Archive** | `#dedad0` (mực `#1c1b18`) | Cuốn sổ tay mở reading-first, sticky timeline index & ghi chú ngữ cảnh tại chỗ. |
| **`/lostpain/`** | **The Open Ledger** | `#0f1011` | Sổ cái mở brutalist 1px, chuyển động cơ học `tabular-nums`, bảng đối soát 5 cột. |
| **`/404`** | **Void Fallback** | `#080808` | Trang lạc hướng đồng bộ `Curtain Engine`, chỉ một đường dẫn sạch về `/`. |

### 1.2 Ngoài phạm vi / Tách biệt
* **`POSTLAIN Life / Finance` (subdomain riêng):** Giữ riêng tư/tách biệt, không đưa lên `Main` hay menu public.
* **`/id/` (`POSTLAIN ID`):** Giữ nguyên trạng thái đang phát triển (khi chưa gắn `GOOGLE_CLIENT_SECRET`); không đưa vào Switchboard của `Main`.
* **`/cv/`:** Giữ độc lập (kế thừa kỹ thuật lazy-load kiểu `orbit.mjs` cho các phần cần tối ưu).

---

## 2. Cấu trúc File mục tiêu

```text
postlain_official_website/
├── index.html                      # Main (3 nhóm)
├── 404.html                        # Void fallback
├── assets/
│   ├── core/
│   │   ├── tokens.css              # Palette, typography, spacing, easing, hairline, z-index
│   │   ├── reset.css               # Reset sạch, typography bảo vệ dấu tiếng Việt, focus-visible
│   │   ├── curtain.css             # Lớp màn đen POSTLAIN + scatter/assemble vectors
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

* **Performance Budget:** Vanilla HTML/CSS/ESM, tổng JS lõi dùng chung (`curtain.js` + `ambient.js` + `i18n.js`) dưới `~20KB` gzip; JS mỗi trang con dưới `~15KB` gzip; mục tiêu `~60fps` trên Android tầm trung (Helio G99/G100, Mali-G57 MC2).

---

## 3. Design System & Quy luật Thẩm mỹ (`assets/core/tokens.css`)

```css
:root {
  /* Palette hai cực */
  --bg-void: #080808;       /* Curtain transition */
  --bg-dark: #141312;       /* Main & Artist */
  --bg-elevated: #1c1a18;   /* Tầng nổi dark */
  --bg-deck: #121314;       /* Launcher */
  --bg-ledger: #0f1011;     /* Lostpain */
  --bg-paper: #dedad0;      /* About & Paper Threshold */

  /* Mực & Hairline 1px */
  --ink-light: #f2efe9;
  --ink-muted: rgba(242, 239, 233, 0.56);
  --line-dark: rgba(255, 255, 255, 0.08);
  --ink-paper: #1c1b18;
  --ink-paper-muted: rgba(28, 27, 24, 0.58);
  --line-paper: rgba(28, 27, 24, 0.18);

  /* Typography */
  --font-display: 'Montserrat', sans-serif;
  --font-editorial: 'Cormorant Garamond', Georgia, serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* Easing cố định */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-match-cut: cubic-bezier(0.76, 0, 0.24, 1);
}
```

### Quy tắc Anti-Slop
* **Thị giác:** Không bento grid tràn lan, không card bo góc SaaS (`16px`), không glow/gradient neon, không mockup điện thoại CSS rỗng, không icon/emoji trang trí vô nghĩa. Chỉ dùng khoảng trống (~35–45%), tương phản nền/mực, và đường kẻ 1px.
* **Tiếng Việt:** Display headline giữ `line-height` tối thiểu `1.04–1.08`, không đặt `overflow: hidden` cắt sát đỉnh chữ để bảo vệ dấu (`Ầ`, `Ể`, `Ộ`, `Ứ`).
* **Cảm ứng:** Toàn bộ `:hover` và pointer tracking bọc trong `@media (hover: hover) and (pointer: fine)`. Vùng chạm mobile tối thiểu `44×44px`, phản hồi nhấn lún `scale(0.985)`.
* **Giọng văn public:** Trung tính, đầm, trưởng thành, nói ít hiểu nhiều. Không xưng `tao/mày` trên HTML, không dùng từ cấm (*empower, elevate, seamless, next-generation, holistic, nâng tầm, đột phá, hệ sinh thái toàn diện*).

---

## 4. Lõi Chuyển động & Song ngữ

### 4.1 `Curtain Engine` (`assets/core/curtain.js` — 5 trạng thái)
1. **`IDLE`**: Trang hoạt động bình thường.
2. **`SCATTER` (`0ms → 420ms`)**: Bấm `[data-curtain-link]` → chặn reload; mọi element `[data-vec="left|right|up|down"]` tách ra (`24–44px`, stagger `28ms`, `opacity → 0`, `--ease-out-expo`).
3. **`HOLD_VOID` (`min 1000ms` / `max 2800ms`)**: Nền `#080808`, chữ `POSTLAIN` fade in. Song song chạy **Silent Preload** (fetch HTML trang đích + preload font/CSS). Quá `2800ms` trên mạng yếu vẫn tự mở để không treo đen. Back/Forward (`bfcache`) rút ngắn còn `~250ms`.
4. **`SWAP`**: Cập nhật nội dung & URL, đồng bộ `VI / EN`, mount module JS của trang mới.
5. **`ASSEMBLE` (`0ms → 650ms`)**: `POSTLAIN` fade out; các element trang mới trôi mượt từ nhiều hướng vào đúng vị trí lưới.
* **Fallback:** `prefers-reduced-motion: reduce` → cross-fade thuần `180ms`. Tắt JS → `<a href>` vẫn hoạt động chuẩn.

### 4.2 `Ambient Field` (`assets/core/ambient.js`)
* Grain cực nhẹ + trường ánh sáng mờ phản hồi tinh tế theo tọa độ con trỏ (desktop) hoặc nhịp cuộn (mobile). Chạy 1 `requestAnimationFrame` loop duy nhất, tự tạm dừng khi tab ở nền (`visibilitychange`).

### 4.3 `VI / EN Transcreation` (`assets/core/i18n.js`)
* Tiếng Việt làm chính; tiếng Anh viết lại bản địa (không dịch word-by-word).
* Lưu bằng `localStorage` (`postlain_lang`) + ưu tiên `?lang=en|vi`.
* Cập nhật `document.documentElement.lang`, `<title>`, và `data-i18n` không reload (`opacity + translateY(6px)` trong `220ms`, giữ nguyên vị trí cuộn).

---

## 5. Lộ trình Triển khai (5 Phases)

### Phase 1 — Core Foundation & Repo Cleanup
* Rà soát & dọn nền tảng: đánh số lại migration trùng (`0002_`), bỏ hardcode trong worker.
* Tạo bộ lõi: `assets/core/tokens.css`, `assets/core/reset.css`, `assets/core/curtain.css`, `assets/core/curtain.js`, `assets/core/ambient.js`, `assets/core/i18n.js`, và `404.html`.

### Phase 2 — `Main` Full Rebuild (`/`)
* Xây `index.html`, `assets/pages/main.css`, `assets/pages/main.js`, `assets/data/i18n.main.json`.
* **Nhóm 1 (Opening):** Nền tối thở nhẹ + `POSTLAIN` + 1 câu định danh đầm, gọn (`VI`: *"Âm nhạc từ 2018. Phần mềm tự xây từ nhu cầu thực tế."* / `EN`: *"Music since 2018. Tools built out of real need."*) + chuyển ngôn ngữ `VI / EN`.
* **Nhóm 2 (Spatial Depth Dock):** 3 tầng chiều sâu không nhãn tiêu đề thô (Launcher / Artist / Lostpain) + **Magnetic Pill** tự morph thành ký hiệu hình học của tầng đang focus.
* **Nhóm 3 (Continuous Paper Threshold):** 20% mép dưới lộ sẵn nền giấy ấm `#dedad0`, cuộn mở rộng `~35–40%`, chạm/kéo xác nhận để kích hoạt `Curtain Engine` sang `/about/`.

### Phase 3 — `/launcher/` Full Rebuild
* Xây `sites/launcher/index.html`, `assets/pages/launcher.css`, `assets/pages/launcher.js`, `assets/data/i18n.launcher.json`.
* **The Console Deck:** Máy chơi game mô phỏng tương tác thật. Gạt chuyển `Console` (ngang — controller-first) ↔ `Personal` (dọc — touch-first) bằng kỹ thuật **FLIP**; hỗ trợ phím mũi tên, `A`/`D`, hoặc vuốt ngang.
* **Tactile Cartridge:** Dải phẳng 1px hiển thị `ARM64` · phiên bản · `SHA-256` rút gọn, nối tải APK thật từ R2; viền dưới biến thành thanh tiến độ `PREPARING → STREAMING → DONE`.

### Phase 4 — `/artist/`, `/about/`, `/lostpain/` Full Rebuild
* **`/artist/` (The Listening Room):** `sites/artist/index.html`, `assets/pages/artist.*`, `i18n.artist.json`. Mạch thật **TEVR (2018 – 03/04/2023) → LUCIINGO (2023) → POSTLAIN**, nền nhuộm sắc độ trầm từ artwork (`--bleed-color`), dải sóng mảnh ngang, link nền tảng sạch ở đáy.
* **`/about/` (The Living Archive):** `sites/about/index.html`, `assets/pages/about.*`, `i18n.about.json`. Nền giấy ấm `#dedad0`, mực `#1c1b18`, `max-width: 66ch`, Sticky Timeline Index + ghi chú ngữ cảnh tại chỗ.
* **`/lostpain/` (The Open Ledger):** `sites/lostpain/index.html`, `assets/pages/lostpain.*`, `i18n.lostpain.json`. Mechanical Precision, lưới brutalist 1px, `tabular-nums`: **96%** từ thiện Việt Nam / **4%** vận hành dự án; dự phòng **6%** mỗi giao dịch & **6%** hàng năm; bảng đối soát 5 cột (*Đã trích dự phòng / Phải trả / Đã chuyển / Người nhận / Bằng chứng*).

### Phase 5 — Full QA, Perf & Anti-Slop Pass
* Audit toàn bộ 5 trang + `/404`: mục tiêu `~60fps` trên Android tầm trung, CLS gần `0`, không cắt dấu tiếng Việt (`360px–430px`).
* Kiểm thử deep link, Back/Forward (`bfcache`), timeout mạng chậm, `prefers-reduced-motion`, WCAG 2.2 AA, và Swap Test copy `VI/EN`.
* Dọn sạch CSS/JS/asset cũ không còn sử dụng.
