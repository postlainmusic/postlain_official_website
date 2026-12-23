# POSTLAIN APPLE-GRADE WEB MASTER PLAYBOOK
## Chương 1 — First Principles

Status: normative creative standard
Scope: POSTLAIN public web, Launcher web, Life, LOSTPAIN, shared design contracts
Authority: subordinate to `docs/ECOSYSTEM_MASTER_BLUEPRINT.md`; product truth always wins over presentation.

> Đây không phải tài liệu “bắt chước Apple”. Mục tiêu là học cách một hệ thống giao diện trưởng thành biến complexity thành hành vi có vẻ hiển nhiên, rồi áp dụng kỷ luật đó để POSTLAIN có ngôn ngữ riêng.

# 1. Clarity — mọi pixel phải làm giảm uncertainty

Clarity không có nghĩa là minimalism. Nó có nghĩa người dùng luôn trả lời được ba câu mà không phải suy luận: **Tôi đang ở đâu? Tôi có thể làm gì? Điều gì sẽ xảy ra nếu tôi làm?**

### Tại sao hiệu quả
Working memory của con người hữu hạn. Mỗi label mơ hồ, CTA cạnh tranh, surface không có hierarchy hoặc motion không báo trước kết quả đều tiêu một phần cognitive budget. Khi UI bắt người dùng tự giải mã cấu trúc, cảm giác “cao cấp” biến thành ma sát.

### Cách triển khai
- Một viewport chỉ có một dominant intention. Secondary actions phải thật sự secondary bằng hierarchy, không chỉ bằng màu.
- Headline phải truyền product truth trước brand attitude. Nếu bỏ visual đi mà câu chữ không cho biết sản phẩm làm gì, headline thất bại.
- Typography tạo hierarchy bằng scale, weight, measure và position trước khi dùng màu.
- Icon không thay label khi ý nghĩa không phổ quát.
- Trạng thái phải phân biệt bằng nhiều tín hiệu, không color-only.
- Progressive disclosure: chỉ đưa complexity lên khi context cần nó.
- Empty/loading/error/success là state của product, không phải phụ kiện sau cùng.

### POSTLAIN rule
Main trả lời ngay POSTLAIN làm gì. Launcher phải cho thấy Console/Personal là hai context của cùng launcher. Life phải cho thấy outcome hằng ngày thay vì “AI finance”. LOSTPAIN phải cho thấy mục đích, nguồn tiền, allocation, trạng thái transfer và evidence trước mọi brand flourish.

# 2. Deference — interface lùi lại để content và task tiến lên

Deference thường bị hiểu sai thành “dùng nhiều transparency”. Bản chất là **visual chrome không được tranh vai chính với thứ người dùng đến để xem hoặc làm**.

### Tại sao hiệu quả
Attention là tài nguyên cạnh tranh. Border, card, glow, badge, container và animation đều tạo visual salience. Khi mọi thành phần đều “nổi”, không còn foreground/background. Người dùng buộc phải scan thay vì nhận ra.

### Cách triển khai
- Không đóng card chỉ để gom khoảng trắng. Proximity và alignment phải được thử trước container.
- Navigation càng quen thuộc càng ít cần biểu diễn.
- Controls xuất hiện theo relevance. Persistent control chỉ dành cho persistent need.
- Decoration không được mang visual weight lớn hơn content.
- Product visual không phải ảnh minh họa bên cạnh copy. Nó phải là bằng chứng cho claim đang đọc.

### POSTLAIN rule
P emblem là anchor, không phải wallpaper. Glow/material chỉ tồn tại khi diễn tả depth/state. Launcher focus có depth vì focus là state thật. Life timeline dùng thời gian làm cấu trúc. LOSTPAIN dùng ledger/evidence làm cấu trúc. Không tạo “premium cards” để lấp layout.

# 3. Depth — hierarchy, causality và spatial continuity

Depth không đồng nghĩa với shadow. Depth là cách giao diện diễn tả **cái gì ở trước, cái gì ở sau, cái gì sinh ra từ cái gì và người dùng đang di chuyển qua không gian nào**.

Spatial UI làm nguyên lý này rõ hơn: object có vị trí, scale, occlusion và relationship. Khi state đổi, object nên có continuity thay vì biến mất rồi một object khác bật lên.

### Tại sao hiệu quả
Não người theo dõi object continuity rất tốt. Khi cùng một object transform giữa hai state, người dùng không phải xây lại mental model. Đây là lý do spatial continuity thường “tự nhiên” hơn hard cut hoặc một chuỗi fade độc lập.

### Cách triển khai
- Z-order phải tương ứng hierarchy thật.
- Shadow chỉ dùng khi cần separation/elevation.
- Scale/blur/translucency phải có spatial reason.
- Shared element nên transform thay vì duplicate + crossfade nếu kỹ thuật cho phép.
- Scroll storytelling dùng spatial continuity, không biến scroll thành remote control cho animation.
- Reduced Motion vẫn phải giữ hierarchy bằng composition tĩnh.

### POSTLAIN rule
Main dùng P như một material anchor có continuity, nhưng không bắt scroll để xem nội dung. Launcher Console → Personal phải được hiểu là context transformation. LOSTPAIN không cần cinematic depth ở nơi số liệu và chứng từ cần phẳng, rõ, kiểm tra được.

# 4. “Design is how it works” — inevitability thay vì novelty

Một interaction tốt tạo cảm giác “đương nhiên nó phải hoạt động như vậy”. Inevitability xuất hiện khi affordance, mapping, feedback và result khớp mental model.

### Cognitive load có ba loại cần kiểm soát
1. **Intrinsic load**: complexity vốn có của task. Không thể xóa, chỉ có thể cấu trúc.
2. **Extraneous load**: complexity do thiết kế gây ra. Phải loại bỏ.
3. **Germane load**: effort giúp người dùng học mental model. Chỉ nên đầu tư khi kiến thức đó tái sử dụng.

### Chu trình interaction bắt buộc
**Intent → Affordance → Action → Immediate feedback → System result → Recovery path.**

Nếu thiếu một mắt xích, interaction chưa hoàn chỉnh.

### Ví dụ
Download APK:
- Intent: muốn cài Launcher.
- Affordance: CTA có label rõ Android/APK.
- Action: click/tap.
- Feedback: trạng thái tải hoặc browser download.
- Result: artifact đúng version/size/checksum.
- Recovery: lỗi artifact/network có thông báo và retry path.

Không được thay chu trình này bằng một nút đẹp có hover.

### POSTLAIN rule
Mọi CTA, focus rail, donation state, Life confirmation và release state phải audit theo chu trình trên.

# 5. Hardware ↔ Software — geometry không được tùy hứng

Apple-grade geometry bắt đầu từ physical context. Screen corner, safe area, viewing distance, input modality và device posture quyết định composition.

## Continuous corners / squircle
Rounded rectangle với circular radius đơn giản tạo curvature thay đổi đột ngột ở điểm nối cạnh-thành-cung. Continuous corner dùng curvature progression mượt hơn, nên hình có cảm giác “căng” tự nhiên và optical mass cân bằng hơn.

Điều cần học không phải copy radius của Apple. Điều cần học là **inner geometry phải có quan hệ với outer geometry**.

### Nested corner rule
Khi một surface nằm trong surface khác:
- inner radius không được chọn độc lập;
- khoảng inset, border thickness và curvature phải tạo optical continuity;
- nếu outer container không có lý do vật lý, đừng bo nó chỉ để “thân thiện”.

## Safe areas
Content quan trọng không được đặt dựa trên viewport rectangle lý tưởng. Mobile phải tính notch/cutout/browser chrome và dynamic viewport. Dùng `env(safe-area-inset-*)`, `svh/dvh` đúng context, và test orientation.

## Input geometry
- Touch target tối thiểu theo tinh thần 44×44pt, nhưng visual shape có thể nhỏ hơn nếu hit area đủ.
- Pointer có hover/fine precision, touch không có.
- Controller focus cần spatial mapping và edge behavior.
- Keyboard focus order phải khớp visual order.

### POSTLAIN rule
Launcher landscape web demo dùng geometry gần console vì interaction metaphor là controller/focus. Mobile Launcher không thu nhỏ console desktop; nó chuyển thành handheld composition. Life ưu tiên thumb reach và reading rhythm. LOSTPAIN ưu tiên document legibility.

# 6. Mathematical Alignment vs Optical Alignment

Mathematical alignment là tọa độ bằng nhau. Optical alignment là **perceived edge/mass bằng nhau**.

Ví dụ:
- Một icon tam giác đặt đúng center bounding box thường nhìn lệch vì visual mass dồn về đáy.
- Chữ tròn O cạnh một vertical rule thường cần overshoot nhẹ.
- Headline có dấu câu có thể cần hanging punctuation để cạnh chữ nhìn thẳng.
- P emblem cạnh wordmark phải căn theo visual mass, không theo PNG box.

### Quy trình
1. Bắt đầu bằng mathematical grid.
2. Quan sát silhouette và negative space.
3. Điều chỉnh optical offset bằng token nhỏ, có lý do.
4. Test ở kích thước thật, không chỉ zoom Figma.
5. Không “nắn mắt” mỗi instance. Offset lặp lại phải trở thành component rule.

# 7. First-Principles Acceptance Gate

Một POSTLAIN surface chỉ qua Chương 1 khi:
- Trong 5 giây người mới hiểu surface là gì và action chính là gì.
- Không có public product/capability claim trái blueprint.
- Một viewport không có nhiều hơn một dominant intention.
- Bỏ glow/gradient/shadow, hierarchy vẫn đọc được.
- Object transform có continuity hoặc lý do rõ cho hard cut.
- Touch/keyboard/controller mapping tương ứng context.
- Mobile composition không phải desktop stack máy móc.
- Reduced Motion vẫn hoàn chỉnh.
- Error/empty/disabled states nói thật trạng thái hệ thống.
- Geometry lồng nhau có quan hệ, không random radius.
- Public website không biến infrastructure như POSTLAIN ID thành product marketing.

# 8. Áp dụng bắt buộc vào POSTLAIN Web

## Main
**Job:** giải thích POSTLAIN, dẫn tới sản phẩm thật, cho thấy native foundation và human responsibility.
- Primary: hiểu POSTLAIN → chọn Launcher/Life.
- Secondary: hiểu foundation, LOSTPAIN.
- Không tạo thêm “world” nếu không phải public product.
- P emblem chỉ là material anchor.

## Launcher
**Job:** cho người xem hiểu transformation Console ↔ Personal và tải artifact thật.
- Console demo phải có focus causality.
- Download metadata là system truth.
- POSTLAIN ID chỉ xuất hiện như capability trong app khi cần giải thích, không thành website riêng.

## Life
**Job:** giảm mental bookkeeping trong ngày.
- Storytelling theo time/context.
- Intelligence luôn reviewable/correctable.
- Shared/private phải rõ.
- Không anthropomorphize AI hoặc claim tự động hóa chưa có bằng chứng.

## LOSTPAIN
**Job:** giải thích hỗ trợ tự nguyện và cho phép kiểm chứng money flow.
- 96/4 chỉ áp dụng đúng nguồn voluntary support như blueprint.
- Commercial allocation là ledger độc lập.
- Donate disabled trước legal/payment gate.
- Khi chưa có verified remittance, hiển thị 0 và giải thích.
- Evidence > decoration.

# 9. Checklist review cho Designer + Engineer

Trước merge, reviewer phải tự trả lời:
1. User intent chính của viewport này là gì?
2. Thành phần nào đang lấy attention nhiều nhất? Nó có xứng đáng không?
3. Có chrome/container nào bỏ đi mà comprehension không giảm không?
4. Motion này giải thích causality hay chỉ tạo spectacle?
5. State change có giữ object continuity không?
6. Copy có giảm uncertainty hay tăng brand fog?
7. Geometry có bắt nguồn từ device/input/context không?
8. Có interaction nào không interrupt/recover được không?
9. Nếu tắt animation và effects, experience còn hoàn chỉnh không?
10. Có claim nào product/backend chưa chứng minh được không?

Nếu câu 1 không trả lời được trong một câu, hoặc câu 10 là “có”, không merge.

---
Chương 1 khóa **behavioral hierarchy** trước aesthetics. Typography, materials, semantic color và spatial rendering chi tiết thuộc Chương 2; spring/interruptibility/velocity thuộc Chương 3. Không dùng kiến thức chương sau để che một IA hoặc interaction model sai từ chương này.
