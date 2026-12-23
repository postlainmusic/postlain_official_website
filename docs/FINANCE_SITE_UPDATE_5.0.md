# Hướng dẫn cập nhật `finance.postlain.com` cho POSTLAIN Life 5.0

Tài liệu triển khai chi tiết để cập nhật trang giới thiệu và tải xuống `finance.postlain.com` (trong `sites/finance/`) khớp với **POSTLAIN Life 5.0.20** (`versionCode: 46`).

---

## 1. Bối cảnh & Phạm vi

| Hạng mục | Chi tiết đã xác minh |
| --- | --- |
| App repo | `postlainmusic/postlain-finance`, chuỗi commit `033a83c..f1f709c` |
| Bản đang phát hành (live) | **5.0.20** (`versionCode: 46`, package `com.postlain.finance.family`) trên `https://finance.postlain.com/latest.json` |
| Website repo | `postlainmusic/postlain_official_website`, lần cập nhật gần nhất cho `sites/finance/` là commit `4bc4d78` (Life 4 AURA) |
| Mục tiêu giao diện | Chuyển bảng màu sang **tông tối Obsidian** đồng bộ với `ObsidianGlass` (`GlassTokens.kt` ở commit cuối `f1f709c`: open canvas, hairline dividers, restrained palette, flat bottom bar) |
| Nguyên tắc phạm vi | **Chủ yếu cập nhật nội dung, KHÔNG chỉnh thiết kế/bố cục đang có** của `sites/finance/index.html` |

### Quy tắc bất biến về thiết kế
- **Giữ nguyên cấu trúc giao diện hiện tại** của `sites/finance/index.html`: bố cục editorial, grid 2 cột (`.hero`, `.money`, `.us`), typography lớn (`h1`, `h2`), nhịp cuộn từng `section`, hiệu ứng `.reveal`, khung điện thoại `.device`/`.screen`, danh sách `.timeline`/`.row`, thanh tiến độ `.goal`/`.bar`, khối `.insight`, và phần `.download`.
- **Không** dùng hướng Liquid Glass hay gradient tím từ các commit trung gian (`fba4fb5`, `3975a08`).
- Chỉ đổi bảng màu sang tông tối Obsidian tiết chế và cập nhật/mở rộng nội dung tính năng mới đúng theo ngôn ngữ thiết kế sẵn có.

---

## 2. Chuyển bảng màu sang tông tối Obsidian (giữ nguyên layout)

### Bảng quy đổi token từ `index.html` hiện tại sang `ObsidianGlass`
Nguồn token trong app: `app/src/main/java/com/postlain/finance/ui/theme/GlassTokens.kt`.

| Vị trí / Selector trong `sites/finance/index.html` | Giá trị hiện tại | Giá trị mới (Obsidian) | Token `ObsidianGlass` | Ghi chú áp dụng |
| --- | --- | --- | --- | --- |
| `meta[name="theme-color"]`, `body`, `.download` | `#f4f1ea` | `#0A0B0D` | `canvas` | Nền gốc toàn trang và thanh trạng thái trình duyệt |
| `.hero` | `#e9e5dc` | `#101318` (hoặc `#0A0B0D`) | `glowPrimary` / `canvas` | Tách nhẹ phần mở đầu bằng tầng tối tiết chế |
| `.money` | `#111713` | `#14161B` | `surface1` | Bề mặt tối tầng 1, xen kẽ tự nhiên với `.hero` |
| `.life` | `#d9e1d6` | `#0D0F13` | `glowSecondary` | Thay mảng xanh nhạt bằng tầng nền tối trung gian |
| `.us` | `#d9cbbd` | `#14161B` | `surface1` | Thay mảng be sáng bằng bề mặt tối tầng 1 |
| `.dark` | `#0c0f0d` | `#0A0B0D` | `canvas` | Giữ độ sâu cao nhất cho khối nhấn cuối |
| Section mới (`#capture`, `#bank`, `#privacy`) | *(mới)* | Xen kẽ `#0A0B0D` / `#14161B` / `#0D0F13` | `canvas` / `surface1` / `glowSecondary` | Không đặt 2 section cùng màu nền liền kề |
| Đường kẻ mảnh (`.row`, `.insight`, `nav`) | `#1d241d26`, `#ffffff22` | `rgba(255,255,255,0.08)` | `divider` (`0x14FFFFFF`) | Hairline divider đồng nhất toàn trang |
| Viền nổi nhẹ (`.device`, `.status`) | `#ffffff14` | `rgba(255,255,255,0.12)` | `borderTopLeft` (`0x1EFFFFFF`) | Tạo ranh giới mảnh cho khung máy và thẻ trạng thái |
| Chữ chính (`body`, `h1`, `h2`, `.metric`, `.row b`) | `#171917`, `#f3f1eb`, `#f6f3ed` | `#F5F6F8` | `ink` | Đảm bảo độ tương phản cao trên nền tối |
| Chữ phụ (`p`, `.money p`, `.dark p`) | `#555b55`, `#aeb5ae` | `#949BA8` | `inkMuted` | Thống nhất màu đoạn mô tả trên mọi section |
| Nhãn / kicker / metadata (`.kicker`, `.row span:first-child`, `small`, `.release`) | `opacity: .55` / `.5` | `#606774` (bỏ giảm opacity quá thấp) | `inkSubtle` | Giữ dễ đọc trên nền `#0A0B0D`–`#14161B` |
| Accent chính (`.primary`, `.pill`, `.bar i`, điểm nhấn `.flow`) | `#17261d`, `#91b79b33`, `#171917` | `#4F8CFF` (`.flow` dùng gradient mờ từ `rgba(79,140,255,0.22)`) | `accent` | Màu nhấn chính duy nhất; `.bar` nền `rgba(255,255,255,0.10)` |
| Chữ trên nút accent (`.primary`, `.pill`) | `#fff`, `#f7f5ef` | `#FFFFFF` | `onAccent` | Giữ rõ nét cho CTA chính |
| Trạng thái ổn định / khoản thu (tùy chọn nhỏ trong mockup) | *(không có)* | `#32D583` | `emerald` | Chỉ dùng tiết chế cho trạng thái "ổn định" hoặc chấm báo thu |
| Link phụ `.secondary` | `border-bottom: 1px solid #8c918c` | `color: #F5F6F8; border-bottom: 1px solid rgba(255,255,255,0.22)` | `ink` / `borderTopLeft` | Giữ phong cách tối giản sẵn có |

### Lưu ý riêng cho `nav`, `.device` / `.screen` và Font chữ
- **Thanh điều hướng (`nav`)**: bỏ `mix-blend-mode: difference` vì toàn trang đã là nền tối (giữ `difference` sẽ làm sai màu chữ và nút `.pill`). Thay bằng nền trong mờ nhẹ:
  ```css
  nav{background:rgba(10,11,13,.82);backdrop-filter:blur(12px);border-bottom:1px solid rgba(255,255,255,.08);color:#F5F6F8}
  ```
- **Khung điện thoại (`.device` & `.screen`)**:
  - `.device`: `background: #14161B; border: 1px solid rgba(255,255,255,.12); box-shadow: 0 40px 80px rgba(0,0,0,.55);` (giữ nguyên `width`, `aspect-ratio`, `border-radius`, `transform`).
  - `.screen`: thay gradient xanh rêu `linear-gradient(160deg,#1b2b20,#0d110e 55%)` bằng nền tối phẳng/tiết chế `linear-gradient(160deg,#1B1E25,#14161B 65%)` (`surface2` → `surface1`).
  - `.status`: `background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.12);`.
- **Font chữ & ràng buộc CSP**:
  - Giữ nguyên system font stack: `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
  - CSP hiện tại trong `sites/finance/worker.mjs` đặt `default-src 'none'`, chặn hoàn toàn font tải từ bên ngoài. **Không** nhúng Google Fonts. Chỉ tự host `Be Vietnam Pro` nếu sau này bổ sung route phục vụ font và thêm `font-src 'self'` trong `worker.mjs`.

---

## 3. Hướng dẫn cập nhật nội dung từng section (`sites/finance/index.html`)

Trong app thực tế, POSTLAIN Life 5.0 tổ chức điều hướng theo 5 tab phẳng: **`Hôm nay`**, **`Tài chính`**, **`Ghi nhanh`**, **`Cuộc sống`**, **`Cá nhân`**. Trang web giữ nhịp kể chuyện gọn theo 4 trục điều hướng chính + nút tải.

### 3.1. Thanh điều hướng (`<nav>`)
- Brand bên trái giữ nguyên `POSTLAIN LIFE`.
- Cập nhật 4 liên kết mục tiêu + 1 nút `.pill`:
  - `#money` → `Tài chính`
  - `#capture` → `Ghi nhanh`
  - `#life` → `Cuộc sống`
  - `#privacy` → `Riêng tư`
  - `/download` (`.pill`) → `Tải xuống`
- Trên mobile (`<=760px`), giữ nguyên rule ẩn các link phụ và chỉ hiện brand + nút `Tải xuống`.

### 3.2. Hero & Mockup điện thoại (`.hero`, `.device`)
- **Bố cục**: giữ nguyên grid 2 cột (`1.05fr .95fr`) + 1 khung `.device`.
- **Nội dung cột trái**: giữ tinh thần 2 người – 1 nhịp sống; rút gọn câu phụ đề bao quát đủ tài chính, lịch trình, việc nhà và kế hoạch chung trong không gian riêng tư của hai vợ chồng.
- **Màn hình `.screen` (mockup)**:
  - Giữ nhịp: ngày minh họa → dòng trạng thái `"Hôm nay ổn."` (có thể thêm chấm hoặc chữ nhấn `#32D583`) → `"CÓ THỂ CHI HÔM NAY"` + số tiền minh họa (`380.000 ₫`) → khối `.status` gồm `"TIẾP THEO"` (lịch/hóa đơn) và thêm 1 dòng ngắn về biến động ngân hàng đang chờ duyệt (ví dụ: `Thông báo ngân hàng · 1 khoản chờ duyệt`).
  - Thêm 1 dòng ghi chú siêu nhỏ (kicker/small `#606774`) dưới hoặc cuối mockup ghi rõ số liệu chỉ là minh họa.

### 3.3. Section Tài chính (`#money`, `.money`)
- **Bố cục**: giữ nguyên grid 2 cột + `.metric` + `.flow` (đổi `.flow:before` sang sắc `#4F8CFF` mờ).
- **Nội dung cần nêu rõ**:
  - 5 lớp quản lý tài chính trong app: **Tổng quan**, **Sổ & Lịch**, **Ví & Nợ**, **Chia lương hai người**, và **Công cụ dự báo**.
  - **Thùng rác**: cho phép khôi phục các khoản lỡ xóa nhầm.
  - Ghi rõ số dư / khả dụng bên phải là ví dụ minh họa.

### 3.4. Section Ghi nhanh / Smart Capture (`#capture` — mới, dùng pattern `.timeline` / `.row`)
- **Bố cục**: tái sử dụng hoàn toàn pattern `<section>` + `.reveal` + `.timeline` / `.row` đã có trong `index.html` (không tạo component phức tạp mới).
- **Nội dung bắt buộc có**:
  - 3 chế độ trong `SmartCaptureSheet`:
    1. **Một câu**: gõ tự nhiên, ví dụ `phở 45k momo riêng · họp thứ 6 14:00`.
    2. **Nhiều dòng**: nhập hàng loạt nhiều khoản cùng lúc, mỗi dòng một khoản.
    3. **Chi tiết**: chọn đầy đủ danh mục, ví, ngày và ghi chú.
  - Hỗ trợ **Giọng nói tiếng Việt** và **Quét hóa đơn**.
  - Tự nhận diện số tiền (`k`, `tr`, phép tính), danh mục, ví, phạm vi **`Chung` / `Riêng`**, và tự định tuyến sang mục **Cuộc sống** nếu câu nhập không có số tiền.
  - Tiện ích truy cập nhanh trên Android: **Widget màn hình chính** và ô **Cài đặt nhanh (Quick Settings tile)**.

### 3.5. Section Tự đọc thông báo ngân hàng & Thông báo / Lưu ý (`#bank` — mới hoặc gộp liền mạch theo pattern `.timeline` / `.row`)
- **Bố cục**: dùng pattern `.timeline` / `.row` (hoặc khối 2 cột giống `.money`/`.us` nếu muốn xen kẽ nhịp thị giác).
- **Nội dung bắt buộc có**:
  - Đọc thông báo giao dịch trên máy từ **14 ngân hàng & ví phổ biến tại Việt Nam**: **MoMo, ZaloPay, ShopeePay, MB, Vietcombank, Techcombank, BIDV, VietinBank, ACB, VPBank, TPBank, Sacombank, Agribank, Cake** (cho phép bật/tắt từng nguồn trong Cài đặt).
  - **Tự động bỏ qua OTP, PIN, mật khẩu và mã xác thực**.
  - **Gộp chuyển ví trong 5 phút**: khi hai tài khoản khác nhau phát sinh cặp biến động ngược chiều cùng số tiền trong vòng 5 phút, app gợi ý gộp thành 1 lệnh chuyển ví thay vì ghi trùng thu/chi.
  - **Luôn để người dùng duyệt**: mọi biến động vào mục **`Thông báo`** với hai nút **`Ghi sổ`** (hoặc **`Gộp chuyển ví`**) và **`Bỏ qua`** — không tự ý đẩy vào sổ.

### 3.6. Section Cuộc sống (`#life`, `.life`) & Hai người (`#us`, `.us`)
- **Bố cục**: giữ nguyên `.timeline`/`.row` ở `#life` và grid 2 cột + `.goal`/`.bar` ở `#us`.
- **Nội dung `#life`**: nêu ngắn gọn **11 không gian sống** (thời gian, việc nhà, sức khỏe, công việc, mối quan hệ, mua sắm, mục tiêu, giấy tờ...), đặt đúng việc cần quan tâm vào đúng thời điểm thay vì nhồi nhét dashboard.
- **Nội dung `#us`**: nhấn mạnh mỗi người vẫn có không gian **`Riêng`**, còn dữ liệu **`Chung`** đồng bộ cho cả hai; ghi nhận **đóng góp tài chính và việc nhà công bằng** giữa hai người; giữ khối mục tiêu minh họa (`Nhật Bản · 2027 · 72%`).

### 3.7. Section Thông minh đúng lúc (`.dark`)
- **Bố cục**: giữ nguyên `.dark` + `.insight`.
- **Nội dung**: giải thích rõ cơ chế gợi ý ngữ cảnh chạy nền theo quy tắc — theo nhịp chi tiêu, hạn hóa đơn, giấy tờ sắp hết hạn, trùng lịch — và **tôn trọng giờ yên tĩnh 22:00–07:00**. Không làm phiền, không dùng chatbot.

### 3.8. Section Bảo mật & Riêng tư (`#privacy` — mới, ngắn gọn)
- **Bố cục**: tái sử dụng pattern `.timeline`/`.row` (3 dòng gọn) để giữ nhịp trang.
- **Nội dung**:
  - Mở khóa bằng **Khuôn mặt, Vân tay** hoặc **mật khẩu tài khoản gia đình**.
  - **Tự khóa theo hẹn giờ**: ngay lập tức, sau 1 phút, 5 phút, hoặc tắt.
  - Dữ liệu cục bộ mã hóa **AES-GCM**; tách biệt tuyệt đối nhánh **`Riêng`** và nhánh **`Chung`**.

### 3.9. Section Tải xuống (`.download`)
- **Bố cục**: giữ nguyên `.download` (căn trái, 1 CTA chính `.primary` trỏ `/download`, 1 dòng `.release` bên dưới).
- **Nội dung `.release`**: hiển thị phiên bản, dung lượng và SHA-256 rút gọn lấy trực tiếp từ R2 metadata thông qua placeholder server-side của `worker.mjs` (chi tiết ở Mục 4). Ghi rõ chỉ phát hành gói Android APK ký sẵn (`com.postlain.finance.family`).

---

### Bảng câu chữ (Copy) tiếng Việt đề xuất

> Giọng văn giữ đúng tinh thần nhân văn, ngắn gọn, tối giản của bản hiện tại. Có thể chép trực tiếp vào `sites/finance/index.html`.

| Section | Kicker | Tiêu đề (`h1`/`h2`) | Nội dung chính (`p` / `.row` / ghi chú) |
| --- | --- | --- | --- |
| **Hero** | `POSTLAIN Life 5` | `Hai người.`<br>`Một nhịp sống.` | `Tài chính, lịch trình, việc nhà và kế hoạch chung trong một không gian riêng tư dành riêng cho hai vợ chồng.`<br>CTA: `Tải POSTLAIN Life` / `Khám phá`<br>Ghi chú mockup: `Số liệu trên màn hình chỉ là minh họa.` |
| **#money** | `Tài chính` | `Biết tiền`<br>`đang đi đâu.` | `Năm lớp rõ ràng — Tổng quan, Sổ & Lịch, Ví & Nợ, Chia lương hai người và Công cụ dự báo — kèm Thùng rác để khôi phục ngay khoản lỡ xóa nhầm.`<br>Nhãn bên phải: `Khả dụng sau dự trù · 12,8 triệu ₫ (minh họa)` |
| **#capture** | `Ghi nhanh` | `Gõ một câu.`<br>`Xong trong vài giây.` | `Chọn Một câu, Nhiều dòng hoặc Chi tiết. Nói tiếng Việt hoặc quét hóa đơn; app tự nhận số tiền (k, tr, phép tính), danh mục, ví, phạm vi Chung hay Riêng — và tự xếp sang Cuộc sống nếu không có số tiền.`<br>Hàng `.row`:<br>• `Một câu` — **`phở 45k momo riêng · họp thứ 6 14:00`** — `Tự tách thu chi & lịch`<br>• `Nhiều dòng` — **`Nhập hàng loạt nhiều khoản cùng lúc`** — `Mỗi dòng 1 khoản`<br>• `Mọi lúc` — **`Giọng nói, Quét hóa đơn, Widget & Cài đặt nhanh`** — `Android` |
| **#bank** | `Thông báo ngân hàng` | `Đọc thay bạn.`<br>`Chờ bạn duyệt.` | `Hỗ trợ 14 ngân hàng & ví phổ biến tại Việt Nam: MoMo, ZaloPay, ShopeePay, MB, Vietcombank, Techcombank, BIDV, VietinBank, ACB, VPBank, TPBank, Sacombank, Agribank, Cake. Bật tắt từng nguồn trong Cài đặt.`<br>Hàng `.row`:<br>• `An toàn` — **`Tự động bỏ qua OTP, PIN, mật khẩu & mã xác thực`** — `Chạy trên máy`<br>• `Thông minh` — **`Gộp chuyển ví trong 5 phút`** — `2 tài khoản ngược chiều`<br>• `Chủ động` — **`Hiện trong Thông báo: Ghi sổ hoặc Bỏ qua`** — `Không tự ý ghi sổ` |
| **#life** | `Cuộc sống` | `Không chỉ`<br>`là tiền.` | `11 không gian sống — từ thời gian, việc nhà, sức khỏe, công việc, mối quan hệ đến mua sắm, mục tiêu và giấy tờ — sắp đúng thứ cần quan tâm vào đúng lúc.`<br>*(Giữ 4 hàng `.row` minh họa sẵn có, thêm chú thích nhỏ rằng đây là lịch minh họa)* |
| **#us** | `Hai người` | `Kế hoạch`<br>`của hai người.` | `Mỗi người vẫn có không gian Riêng. Dữ liệu Chung đồng bộ cho cả hai, ghi nhận công bằng cả đóng góp tài chính lẫn việc nhà.`<br>*(Giữ khối `.goal` minh họa `Nhật Bản · 2027 · 72%`)* |
| **.dark** | `Đúng lúc, đúng việc` | `Hiểu nhịp sống.`<br>`Không làm phiền.` | `Gợi ý ngữ cảnh chạy nền theo nhịp chi tiêu, hạn hóa đơn, giấy tờ sắp hết hạn và trùng lịch — luôn tôn trọng giờ yên tĩnh 22:00–07:00. Không chatbot, không thông báo thừa.`<br>Khối `.insight`: `NẾU THANH TOÁN TIỀN ĐIỆN HÔM NAY` → **`Quỹ tuần vẫn còn 2,4 triệu ₫.`** |
| **#privacy** | `Riêng tư & Bảo mật` | `Dữ liệu ở yên`<br>`trong tay bạn.` | `Thiết kế cho gia đình, giữ kín mọi thứ cần kín.`<br>Hàng `.row`:<br>• `Khóa app` — **`Khuôn mặt, Vân tay hoặc mật khẩu gia đình`** — `Tự khóa 0 / 1 / 5 phút`<br>• `Mã hóa` — **`Dữ liệu cục bộ mã hóa AES-GCM`** — `An toàn trên máy`<br>• `Tách bạch` — **`Nhánh Riêng và nhánh Chung tách biệt tuyệt đối`** — `Chỉ chia sẻ phần Chung` |
| **.download** | `Android APK` | `Mang cuộc sống`<br>`về cùng một chỗ.` | CTA: `Tải POSTLAIN Life`<br>Dòng `.release`: `Phiên bản {{VERSION}} · {{SIZE}} MB · SHA-256 {{SHA}}` *(xem Mục 4)* |

---

## 4. Chỉnh sửa tối thiểu cho `sites/finance/worker.mjs` & lỗi CSP

### 4.1. Phát hiện lỗi CSP hiện tại
Ở dòng 15 của `sites/finance/worker.mjs`, header `Content-Security-Policy` đang là:
```text
default-src 'none'; img-src https://postlain.com; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
```
Do có `default-src 'none'` và **không có `connect-src 'self'`**, lệnh `fetch('/latest.json')` ở dòng 24 của `sites/finance/index.html` bị trình duyệt chặn ngay lập tức và luôn rơi vào fallback `'Bản Android mới nhất'`.

### 4.2. Hai cách xử lý sạch (Khuyến nghị Cách 1)
1. **Cách 1 (Khuyến nghị — dùng server-side placeholder có sẵn)**:
   - Trong `sites/finance/index.html`, đặt trực tiếp placeholder mà `worker.mjs` đã thay thế sẵn vào `<div class="release">`:
     ```html
     <div class="release" id="release">Phiên bản {{VERSION}} · {{SIZE}} MB · SHA-256 {{SHA_SHORT}}</div>
     ```
     *(Nếu không thêm `{{SHA_SHORT}}`, có thể giữ `{{SHA}}` hoặc rút gọn ở `worker.mjs` bằng `sha256.slice(0, 12)`.)*
   - **Xóa hẳn** dòng `fetch('/latest.json')...` trong `<script>` của `index.html`.
   - Lợi ích: không phải nới rộng CSP, thông tin bản phát hành hiển thị tức thì (0 request phụ, hoạt động cả khi tắt JS).
2. **Cách 2 (Nếu vẫn muốn giữ `fetch('/latest.json')` ở client)**:
   - Thêm `connect-src 'self';` vào chuỗi `Content-Security-Policy` trong `sites/finance/worker.mjs`.

### 4.3. Dọn chuỗi cũ `"Life 3"` trong `worker.mjs`
Dòng 15 của `sites/finance/worker.mjs` hiện vẫn còn đoạn thay thế cũ:
```js
.replaceAll('{{STATUS}}',Number(versionCode??file.customMetadata.versioncode)>=26?'Life 3 đã phát hành':'Life 3 đang kiểm thử · APK hiện tại là Finance 2')
```
- **Khuyến nghị**: xóa `.replaceAll('{{STATUS}}', ...)` nếu `index.html` không dùng `{{STATUS}}`.
- Nếu muốn giữ `{{STATUS}}`, cập nhật ngưỡng lên `>=46` với chuỗi phản ánh đúng Life 5 (không còn chữ `"Life 3"` hay `"Finance 2"`).

### 4.4. Các bất biến trong `worker.mjs` KHÔNG được thay đổi
- R2 object key: `latest.apk`
- R2 binding: `env.FILES` (trỏ tới bucket `postlain-finance-releases`)
- Các route hỗ trợ: `/`, `/latest.json`, `/download`, `/download/`, `/latest.apk`
- Regex tên file tải về: `/^\/POSTLAIN-(?:Finance|Life)-[0-9.]+\.apk$/`
- Header `Content-Disposition: attachment; filename="POSTLAIN-Life-<version>.apk"` và `Content-Type: application/vnd.android.package-archive`

---

## 5. Ràng buộc trung thực (Không được viết trên web)

- [ ] **Không** viết "kết nối API ngân hàng trực tiếp" hay "liên kết tài khoản ngân hàng" — thực tế app chỉ đọc thông báo giao dịch trên thiết bị và chờ người dùng bấm duyệt.
- [ ] **Không** gọi là "trợ lý AI" hay "chatbot AI" — hệ thống gợi ý là tính toán ngữ cảnh chạy nền theo quy tắc, không có màn hình chat.
- [ ] **Không** hứa hẹn bản iOS hay web app — hiện chỉ phát hành gói Android APK ký sẵn (`com.postlain.finance.family`).
- [ ] **Không** hardcode số phiên bản (`5.0.20`), `versionCode` (`46`), dung lượng hay SHA-256 cứng trong HTML — luôn đọc động từ R2 metadata qua `worker.mjs` / `/latest.json`.
- [ ] **Luôn** ghi chú rõ mọi số tiền, lịch trình, mục tiêu hiển thị trên giao diện trang web chỉ là ví dụ minh họa.

---

## 6. Quy trình kiểm tra & triển khai

### 6.1. Kiểm tra build & test cục bộ
```bash
# 1. Build bundle Worker và kiểm tra cú pháp JS
cd sites/finance && node build.mjs > /tmp/finance-worker.mjs && node --check /tmp/finance-worker.mjs

# 2. Chạy toàn bộ bộ test của repo (từ thư mục gốc repo)
cd ../.. && node --test tests/*.test.mjs
```

### 6.2. Kiểm tra trực quan & khả năng truy cập
- [ ] Kiểm tra khung nhìn **mobile `360px`**: không tràn ngang (`scrollWidth <= innerWidth`), `nav` chỉ hiện brand + nút `Tải xuống`, `.row` ẩn cột phụ mượt mà, `.device` cân đối.
- [ ] Kiểm tra khung nhìn **desktop `1440px`**: giữ đúng grid 2 cột (`.hero`, `.money`, `.us`), khoảng thở và typography lớn không bị vỡ.
- [ ] Kiểm tra tương phản trên nền tối Obsidian (`#0A0B0D` / `#14161B` với `#F5F6F8`, `#949BA8`, `#606774`, nút `#4F8CFF` chữ `#FFFFFF`).
- [ ] Bật `prefers-reduced-motion: reduce`: toàn bộ khối `.reveal` hiển thị ngay (`opacity: 1; transform: none`), không có chuyển động mượt gây khó chịu.

### 6.3. Triển khai & xác minh sau deploy
1. Triển khai `/tmp/finance-worker.mjs` lên Cloudflare Worker **`postlain-finance-download`** với R2 binding **`FILES`** → bucket **`postlain-finance-releases`** (theo hướng dẫn tại `sites/finance/README.md`).
2. Xác minh metadata và toàn vẹn file APK:
   ```bash
   curl -fsS https://finance.postlain.com/latest.json
   curl -fsSL https://finance.postlain.com/download -o /tmp/latest.apk && sha256sum /tmp/latest.apk
   ```
   - Đối chiếu `sha256sum` của `/tmp/latest.apk` trùng khớp 100% với trường `sha256` trong `/latest.json`.
3. Xác minh HTML thực tế tại `https://finance.postlain.com/`:
   - Hiển thị đúng phiên bản và dung lượng từ R2 (không còn chuỗi placeholder chưa thay như `{{VERSION}}`, không còn chữ `"Life 3"`).
   - Mở DevTools Console: **0 lỗi CSP** (không còn lỗi chặn `fetch('/latest.json')` hoặc font ngoài).
