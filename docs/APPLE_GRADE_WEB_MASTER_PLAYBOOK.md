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


# Chương 2 — Visual & Spatial Architecture

Chương này không định nghĩa “style đẹp”. Nó định nghĩa cách mắt người đọc hierarchy, cách vật thể chiếm không gian và cách visual system giữ được coherence khi đổi surface, theme và thiết bị.

# 10. Geometry — grid là điểm bắt đầu, optical balance mới là kết quả

Mathematical alignment đảm bảo hệ thống có quy luật. Optical alignment sửa sai lệch do hình dạng glyph, icon, negative space và perceived mass tạo ra. Hai thứ không đối lập: **mathematical grid tạo consistency; optical correction tạo cảm giác đúng.**

## Alignment hierarchy
1. **Structural alignment:** section edge, content column, baseline, grid.
2. **Component alignment:** icon-label, control-label, nested surface.
3. **Optical correction:** overshoot/offset nhỏ sau khi hai tầng trên đúng.

Không được dùng optical correction để cứu một grid sai.

## Continuous geometry
Radius là quan hệ hình học, không phải decoration token rải đều.
- Surface gắn với device có thể dùng continuous-looking curvature.
- Document/ledger/list ưu tiên cạnh phẳng hoặc radius thấp.
- Nested surface phải giảm radius theo inset và optical relation.
- Pill chỉ dành cho control/state thực sự có capsule semantics. Không pill hóa navigation chỉ để trông “premium”.

### POSTLAIN
Launcher device surfaces có curvature lớn nhất. Life handheld surface có curvature vừa. Main product regions chủ yếu dùng composition + whitespace. LOSTPAIN gần document nhất nên geometry phẳng nhất.

# 11. Typography — hierarchy bằng metric trước màu

Typography là layout engine. Một type system tốt phải kiểm soát **size, weight, leading, tracking, measure, wrapping và optical edge** cùng lúc.

## Display
Display type lớn cần tracking âm dần khi size tăng vì khoảng trắng nội tại của glyph cũng phóng đại. Leading phải chặt nhưng không làm dấu tiếng Việt va nhau. Không dùng ultra-light chỉ để tạo vẻ sang nếu contrast giảm.

## Reading
Body copy ưu tiên reading measure khoảng 45–75 ký tự mỗi dòng tùy ngữ cảnh. Leading tăng khi line dài hoặc contrast thấp. Body không được dùng tracking âm kiểu display.

## Metadata
Monospace chỉ dùng cho dữ liệu có bản chất machine/system: version, time, ledger state, coordinate, build. Không dùng monospace như gia vị “tech”.

## Dynamic scale
Web không sao chép Dynamic Type API của iOS, nhưng phải giữ cùng tư duy:
- dùng `clamp()` có biên hợp lý;
- zoom 200% không mất nội dung;
- mobile display scale theo viewport nhưng không chiếm hết first screen;
- text wrapping được coi là một state cần thiết kế.

### POSTLAIN
Main: editorial product hierarchy.
Launcher: display condensed về cảm giác không gian, metadata machine-only.
Life: reading-first, mềm hơn nhưng không “lifestyle magazine”.
LOSTPAIN: report/editorial, con số lớn chỉ khi con số là nội dung.

# 12. Materiality & Vibrancy — material phải giải thích layer

Blur, translucency và shadow không phải dấu hiệu cao cấp. Chúng là công cụ phân tách spatial layer.

## Material contract
Một material chỉ hợp lệ nếu trả lời được:
- Nó nằm trước hay sau content?
- Nó có di chuyển độc lập không?
- Background có cần tiếp tục được nhận biết qua layer không?
- Contrast sau compositing có còn đạt không?

Nếu không, dùng opaque surface.

## Vibrancy
Vibrancy là cách foreground giữ legibility trong translucent material bằng quan hệ luminance/contrast, không phải chữ neon trên glass. Web implementation phải ưu tiên semantic foreground/background và fallback opaque khi `backdrop-filter` không phù hợp.

## Shadow
Shadow tốt thường có nhiều thành phần cảm nhận: contact separation gần + ambient falloff xa. Nhưng shadow không được thay border/hierarchy khi surface thực chất cùng plane.

### POSTLAIN
Main P có thể có atmospheric light vì nó là material anchor.
Launcher console/device có elevation vì nó là simulated hardware surface.
Life phone có elevation vừa đủ để tách khỏi timeline.
LOSTPAIN ledger/report không dùng floating-card shadow.

# 13. Semantic Color — màu mô tả vai trò, không mô tả file CSS

Không đặt tư duy hệ thống ở `#fff`, `#111`, “blue-500”. Primitive có thể là raw values, nhưng component phải tiêu thụ **semantic tokens**.

## Token ladder
Primitive → Semantic → Component.

Ví dụ:
`neutral-950` → `surface-canvas-dark` → `launcher-console-background`.

Semantic roles tối thiểu:
- canvas / elevated / recessed
- text-primary / secondary / tertiary
- separator
- accent / accent-foreground
- status-success / warning / danger / info
- focus-ring
- disabled foreground/background

## Adaptation
Light/Dark/High Contrast phải đổi semantic mapping, không sửa từng component. `prefers-contrast`, `forced-colors`, `color-scheme` và browser/system controls phải được xem là input của design system.

Màu không bao giờ là tín hiệu duy nhất cho state.

# 14. Spatial Architecture — mỗi surface có một depth model

Shared brand không có nghĩa mọi website cùng material.

**Main:** canvas → content → material anchor. Depth thấp, editorial.
**Launcher:** environment → device surface → focused object → system metadata. Depth cao nhất vì focus/navigation cần spatial separation.
**Life:** day canvas → contextual event → handheld summary. Depth vừa, temporal hierarchy quan trọng hơn elevation.
**LOSTPAIN:** document canvas → section → ledger/evidence. Depth thấp nhất, trust đến từ legibility.

Điều này ngăn design system biến thành một bộ card dùng lại ở mọi nơi.

# 15. Chương 2 Acceptance Gate

- Heading/body/metadata có role rõ; monospace không dùng để “trông tech”.
- Display text không phá tiếng Việt, không clipping khi zoom.
- Reading measure có chủ đích.
- Radius phản ánh object class; pill có semantics.
- Nested radii có quan hệ hình học.
- Shadow/blur/translucency đều có spatial reason.
- Hierarchy vẫn hoạt động khi bỏ shadow.
- Component dùng semantic color role thay raw visual intention.
- Focus/disabled/error không dựa chỉ vào màu.
- High contrast/forced colors không làm mất action.
- Main/Launcher/Life/LOSTPAIN giữ depth model khác nhau theo job.
- Optical correction được ghi thành reusable rule nếu lặp lại.

Không đạt gate này thì chưa được sang motion polish.


# Chương 3 — Fluid Interfaces & Motion Physics

Motion không phải lớp polish phủ sau UI. Nó là **mô hình thời gian của state change**. Một chuyển động Apple-grade phải giúp não theo dõi object, causality hoặc input. Nếu animation không làm một trong ba việc đó, mặc định bỏ.

# 16. Bezier vs Spring — chọn theo bản chất chuyển động

Cubic Bezier mô tả tiến độ theo thời gian định trước. Nó phù hợp với transition có duration hữu hạn, không phụ thuộc vận tốc đầu vào: opacity reveal, color interpolation, disclosure nhỏ.

Spring mô tả hệ động lực. Trạng thái được xác định bởi **mass, stiffness, damping, velocity** thay vì “chạy 350ms”. Nó phù hợp khi object phản hồi gesture/focus/drag và cần tiếp tục tự nhiên từ trạng thái hiện tại.

Phương trình khái niệm:
`m x'' + c x' + k(x-target) = 0`

- **Mass (m):** quán tính cảm nhận.
- **Stiffness (k):** lực kéo về target.
- **Damping (c):** mức tiêu tán năng lượng.
- **Velocity:** điều kiện ban đầu, đặc biệt quan trọng khi gesture kết thúc.

Linear easing gần như không phù hợp với vật thể tương tác vì vận tốc đổi đột ngột ở start/stop. Nhưng cũng không được “spring hóa” opacity hoặc text chỉ để khoe physics.

# 17. Interruptibility — input mới luôn thắng animation cũ

Animation không được khóa UI. Nếu user đổi ý giữa chừng, target mới phải được áp vào **state hiện tại**, không reset object về điểm đầu rồi chạy animation khác.

### Contract
- State source of truth tách khỏi animation state.
- Mỗi frame tiến từ current → latest target.
- Input mới chỉ thay target/velocity.
- Không queue animation interaction trừ khi sequence là semantic bắt buộc.
- Focus/navigation phải phản hồi trong frame kế tiếp.

CSS transition có thể interrupt trong nhiều trường hợp, nhưng khi cần velocity continuity hoặc nhiều target liên tục, dùng frame loop/spring state.

# 18. Velocity Preservation

Gesture kết thúc không đồng nghĩa velocity bằng 0. Nếu object đang di chuyển 800px/s rồi pointer/touch thả ra, motion tiếp theo phải bắt đầu với vận tốc đó hoặc một projection có kiểm soát.

### Áp dụng web
- Scroll-driven transform đọc scroll position trực tiếp, không thêm smoothing làm input bị trễ.
- Drag/carousel có thể estimate velocity từ delta position / delta time.
- Focus rail từ keyboard không có gesture velocity vật lý, nên spring dùng current displacement và target mới, không giả inertia quá mức.
- Pointer parallax phải có biên rất nhỏ; không “đuổi chuột” chậm như vật thể nặng.

# 19. Motion hierarchy

POSTLAIN có bốn lớp motion:

1. **Input response** — 0–1 frame để feedback bắt đầu.
2. **State transition** — spring/short interpolation để object đi tới state mới.
3. **Narrative transform** — scroll-linked, chỉ khi continuity giúp hiểu câu chuyện.
4. **Atmosphere** — gần như tĩnh; không được cạnh tranh với content.

Thứ tự ưu tiên cũng chính là thứ tự được giữ khi thiết bị yếu hoặc user bật Reduce Motion.

# 20. Scroll-driven storytelling

Scroll là navigation input, không phải timeline video mặc định.

### Quy tắc
- Content phải đọc được khi animation không chạy.
- Không chặn native scroll.
- Không ép scroll distance dài chỉ để xem effect.
- Scroll-linked transform phải map trực tiếp với progress hoặc dùng browser-native timeline khi đủ support.
- Sticky chỉ dùng khi object continuity cần một reference frame ổn định.
- Video scrubbing/WebGL chỉ hợp lệ nếu visual đó mang thông tin mà HTML/CSS tĩnh không truyền đạt đủ.

Main có thể dùng P anchor để tạo continuity. Launcher có thể dùng transformation Console → Personal khi implementation đủ thật. LOSTPAIN không cần cinematic scroll quanh ledger.

# 21. Haptics & Sound

Web không được giả haptic bằng rung tùy tiện. Haptic/sound chỉ hợp lý trong native Launcher/Life khi:
- feedback trùng đúng event semantic;
- latency thấp;
- không lặp gây mệt;
- user/system setting được tôn trọng.

Motion, audio và haptic phải cùng xác nhận một state change, không ba hiệu ứng độc lập.

# 22. Frame Budget

Ở 120Hz, frame budget lý thuyết khoảng **8.33ms**; ở 60Hz khoảng **16.67ms**. JS animation phải giữ main-thread work rất thấp để còn budget cho style/layout/paint/composite.

### Engineering rules
- Animate ưu tiên `transform` và `opacity`.
- Không đọc layout rồi ghi layout lặp lại trong cùng frame.
- Event pointer/scroll chỉ cập nhật target; render qua một `requestAnimationFrame`.
- Không tạo nhiều RAF loop cạnh tranh.
- Không animate blur lớn liên tục trên mobile.
- Không animate layout properties trong hot interaction nếu transform giải quyết được.
- Background tab/visibility phải không tiêu animation work vô ích.

# 23. Reduced Motion

Reduce Motion không phải `animation:none` rồi xong. Nó giữ **causality và state**, bỏ travel/zoom/parallax không cần thiết.
- Focus vẫn đổi contrast/outline.
- Disclosure vẫn hiện kết quả.
- Scroll narrative chuyển thành static composition.
- Không dùng opacity fade quá dài để thay thế chuyển động đã bỏ.

# 24. POSTLAIN Motion Contracts

## Main
P anchor phản hồi pointer/scroll bằng transform nhỏ. Input scroll map trực tiếp; pointer có spring nhẹ chỉ để tránh discontinuity. Không thêm ambient loop.

## Launcher
Game focus là interaction vật lý chính. Focus response bắt đầu ngay; visual offset dùng spring có thể interrupt. Keyboard đổi target liên tục không queue. Console → Personal về sau chỉ được làm khi giữ semantic continuity.

## Life
Motion theo temporal disclosure, không “dashboard cards floating”. Confirmation/error ưu tiên feedback rõ hơn spectacle.

## LOSTPAIN
Motion tối thiểu. Ledger, allocation và evidence không dịch chuyển khi user đang đọc/đối chiếu. Trust surface ưu tiên stability.

# 25. Chương 3 Acceptance Gate

- Mỗi animation có semantic reason: input, state, continuity hoặc narrative.
- Interaction animation interruptible.
- Input feedback bắt đầu trong frame kế tiếp.
- Gesture-driven motion không xóa velocity vô cớ.
- Không queue focus animation.
- Scroll native không bị khóa.
- Content hoàn chỉnh khi JS/motion tắt.
- Hot-path animation chỉ dùng compositor-friendly properties khi khả thi.
- Không có infinite decorative loop trên core surfaces.
- Reduce Motion giữ state clarity.
- 120Hz target được xem như frame-budget constraint, không phải claim marketing.
- LOSTPAIN không nhận cinematic motion chỉ vì các surface khác có.

Không qua gate này thì chưa được gọi motion “premium”.


# Chương 4 — Design Systems Engineering

Design system không phải thư viện component. Nó là **hệ thống giới hạn quyết định** để nhiều người có thể tạo trải nghiệm nhất quán mà không phải nhớ hàng trăm quy tắc bằng đầu.

# 26. Token Architecture — Primitive → Semantic → Component

## Primitive
Raw values không mang ý nghĩa sản phẩm: spacing scale, neutral palette, type metrics, radius, duration. Primitive không được dùng trực tiếp trong feature code nếu semantic role đã tồn tại.

## Semantic
Mô tả ý nghĩa theo context: `text-primary`, `surface-canvas`, `separator`, `focus-ring`, `space-section`, `hit-min`.

## Component
Chỉ tạo khi component thật sự cần contract riêng: `console-focus-surface`, `ledger-separator`. Component token phải map về semantic token trước khi rơi xuống primitive.

### Quy tắc
- Không encode tên màu vào semantic token.
- Không encode một page cụ thể vào primitive.
- Theme đổi semantic mapping, không rewrite component.
- Token mới phải giải quyết pattern lặp lại, không phải một pixel lệch duy nhất.

# 27. Component API — flexible nhưng khó dùng sai

Một component tốt có **small legal state space**. API càng cho phép mọi thứ, system càng dễ sinh variant rác.

### Guardrails
- Required semantics phải required trong markup/API.
- Variant dùng enum/state hữu hạn, không arbitrary class string.
- Disabled khác loading; selected khác focused; destructive khác accent.
- Visual state phải bắt nguồn từ semantic state.
- DOM order giữ reading/focus order; CSS không đảo logic chỉ để đẹp.
- Component không tự quyết business state.

Ví dụ CTA download không nhận prop “blue=true”. Nó nhận intent/action state. Styling map từ semantic intent.

# 28. Shared System ≠ Shared Art Direction

POSTLAIN chia sẻ:
- spacing primitives
- hit target
- focus contract
- typography roles
- semantic state
- accessibility behavior
- motion policy
- safe-area helpers

POSTLAIN **không** ép chia sẻ:
- section composition
- depth model
- product-specific radius
- storytelling pacing
- hero geometry

Nếu shared component khiến LOSTPAIN trông như Launcher, abstraction đã sai.

# 29. Accessibility là architecture

Accessibility không phải checklist cuối sprint. Nó ảnh hưởng component API từ đầu.

## Hit target
Interactive target chuẩn tối thiểu theo tinh thần 44×44pt. Visual glyph có thể nhỏ hơn nhưng interactive box không được nhỏ theo.

## Keyboard
- Tất cả action reachable.
- Focus order = reading order.
- `:focus-visible` không bị xóa.
- Roving focus chỉ dùng khi composite widget có semantics phù hợp.

## VoiceOver / screen reader
- Native element trước ARIA.
- Accessible name mô tả action/result, không mô tả hình dạng.
- Heading structure phản ánh document hierarchy.
- Dynamic state dùng ARIA chỉ khi native semantics không đủ.

## Contrast
Contrast là semantic relationship. High Contrast / Forced Colors phải giữ action/state, không chỉ “cố giống screenshot”.

## Reduce Motion
Component phải có non-motion state contract. Không để business result phụ thuộc animation completion.

# 30. Responsive Component Contract

Responsive không phải breakpoint override vô hạn.
- Component định nghĩa intrinsic behavior trước.
- Container/query hoặc available width quyết định reflow khi phù hợp.
- Touch/pointer capability là input riêng với viewport width.
- Safe area là environmental token.
- Text expansion và 200% zoom là layout state hợp lệ.

# 31. Design Library Governance

Mỗi primitive/component shared cần:
1. Purpose.
2. Legal states.
3. Accessibility contract.
4. Responsive behavior.
5. Motion behavior.
6. Do-not-use cases.

### Change policy
- Primitive breaking change phải audit toàn ecosystem.
- Semantic rename cần migration.
- Page-specific exception không được âm thầm đẩy thành global.
- Deprecated token/component có removal path.
- Design decision log ghi lý do, không chỉ ghi “đã đổi”.

# 32. Engineering Boundary

Shared layer không được biết business logic. Product layer không được hard-code system behavior đã có primitive.

Dependency direction:
**Primitive → Semantic contract → Product composition → Product state**

Không đảo chiều để một trang kéo global system theo nhu cầu cục bộ.

# 33. POSTLAIN Core Web Contracts

Shared primitives bắt buộc:
- font families / font smoothing policy
- spacing rhythm
- minimum hit target
- focus ring width/offset
- safe-area insets
- semantic separator
- reduced-motion switch
- high-contrast/forced-colors behavior
- visually-hidden utility

Product-owned:
- Main editorial composition
- Launcher console/device geometry
- Life temporal composition
- LOSTPAIN document/ledger composition

# 34. Chương 4 Acceptance Gate

- Không component nào yêu cầu raw color để biểu diễn semantic state.
- Shared primitive không chứa tên product.
- Interactive target đạt minimum hit contract.
- Focus visible và reading order đúng.
- Native HTML semantics được ưu tiên trước ARIA.
- Disabled/loading/selected/focused là state khác nhau.
- Reduce Motion không làm mất result.
- Forced Colors vẫn phân biệt action/state.
- 200% zoom không khóa content/action.
- Shared system không làm bốn surface đồng dạng.
- Mỗi abstraction mới giải quyết ít nhất một pattern lặp lại có thật.
- Business logic không nằm trong design primitive.

Chỉ sau khi library contract ổn định mới được xây storytelling phức tạp ở Chương 5.


# Chương 5 — Awwwards × Apple Web Storytelling

Một product page tốt không phải chuỗi section. Nó là **chuỗi thay đổi hiểu biết**: mỗi scene trả lời một câu hỏi và tạo lý do tự nhiên để đi tiếp.

# 35. Narrative Architecture

Một scene chỉ hợp lệ khi có:
- **Question:** user đang cần hiểu gì?
- **Evidence:** visual/interaction nào chứng minh câu trả lời?
- **Transition:** hiểu biết mới dẫn sang câu hỏi kế tiếp thế nào?

Không có ba thứ này thì section chỉ là content inventory.

## Product-page rhythm
Apple-grade pacing thường luân phiên:
**orientation → proof → detail → breath → transformation → proof → decision**.

Khoảng trắng là temporal device. Nó cho mắt đóng một ý trước khi mở ý khác. Không dùng whitespace khổng lồ để giả sophistication.

# 36. Bento Grid

Bento không phải default layout. Nó phù hợp khi nhiều capability **đồng cấp nhưng khác loại bằng chứng** cần scan trong một viewport.

Không dùng Bento:
- cho narrative tuần tự;
- cho ledger/report;
- khi card chỉ chứa icon + title + 2 dòng copy;
- để lấp khoảng trống.

Một Bento tốt có dominant tile, supporting tiles và reading order rõ. Nếu mọi tile cùng weight, đó chỉ là dashboard.

# 37. Sticky Scroll-telling

Sticky hợp lệ khi một object cần giữ reference frame trong lúc evidence/state xung quanh thay đổi.

### Contract
- Native scroll không bị hijack.
- Sticky region có exit rõ.
- Nội dung text vẫn ở DOM/reading order.
- Không yêu cầu user cuộn 5000px để xem một animation 3 giây.
- Mobile có composition thay thế nếu sticky làm viewport quá chật.

# 38. Signature Moment

Website of the Year cần ít nhất một khoảnh khắc không thể thay logo bằng brand khác mà vẫn hợp lý. Signature moment phải sinh từ **product truth**, không từ shader.

POSTLAIN signature:
**Context Shift** — cùng một computational object thay đổi hình học và interaction model theo context.

Trên Main, hai product không xuất hiện như hai card độc lập. Một stage cho thấy “context” là nguyên tắc chung: play → daily life. Trên Launcher, cùng device frame chuyển từ landscape Console sang portrait Personal. Đây là bằng chứng trực tiếp cho câu “một launcher, hai ngữ cảnh”.

# 39. Progressive Enhancement Stack

Ưu tiên theo thứ tự:
1. semantic HTML + CSS composition;
2. CSS sticky/scroll progress khi browser hỗ trợ;
3. small JS state/physics;
4. Canvas/WebGL/video chỉ khi nội dung cần raster/3D/time-based evidence.

WebGL không được dùng chỉ vì giải thưởng. Nếu CSS transform truyền đạt cùng thông tin với ít CPU/GPU/battery hơn, CSS thắng.

# 40. Video / Canvas / WebGL Performance

Nếu dùng:
- poster/first frame phải có meaning;
- lazy-load ngoài critical path;
- media query cho reduced-data/reduced-motion khi khả thi;
- resolution/DPR có cap;
- offscreen work dừng;
- interaction không phụ thuộc asset nặng tải xong;
- fallback HTML vẫn truyền product claim.

Video scrubbing phải map frame với progress có chủ đích; không decode hàng trăm frame chỉ để background “xịn”.

# 41. Editorial Composition

Typography lớn chỉ được dùng khi câu chữ xứng đáng với diện tích. Một scene có thể dùng asymmetry, overlap hoặc off-grid optical placement, nhưng reading order và responsive logic vẫn phải rõ.

Awwwards craft đến từ **controlled exception** trên một system mạnh, không phải phá grid ở mọi section.

# 42. POSTLAIN Story Map

## Main
1. Orientation: POSTLAIN làm Launcher + Life.
2. Context Stage: một nguyên tắc, hai context.
3. Product proof: Launcher và Life bằng UI evidence.
4. Native foundation: vì sao behavior đó khả thi.
5. Principle/breath.
6. Human responsibility: LOSTPAIN.
7. Exit paths.

## Launcher
1. Orientation: một launcher, hai context.
2. Live Console focus proof.
3. Context Shift stage: landscape → portrait.
4. Personal proof.
5. Capability details.
6. Release/download decision.

## Life
Story là một ngày, không phải feature catalogue.

## LOSTPAIN
Story là money flow + evidence, không phải cinematic brand journey.

# 43. Chương 5 Acceptance Gate

- Mỗi scene có question/evidence/transition.
- Có ít nhất một signature interaction bắt nguồn từ product truth.
- Signature vẫn hiểu được khi motion giảm.
- Sticky không hijack native scroll.
- Mobile có narrative composition riêng.
- Bento chỉ dùng cho capability scan thật.
- Heavy media không nằm trên critical path nếu không bắt buộc.
- WebGL/Canvas có fallback và lý do vượt CSS/DOM.
- Story không che product status hoặc CTA.
- Không có section tồn tại chỉ vì “website award cần section này”.
- Performance budget có quyền veto visual spectacle.

Awwwards craft chỉ được tính khi usability và product truth vẫn thắng.


# Chương 6 — Anti-Patterns: Những thứ một hệ Apple-grade không được phép dùng để che thiết kế yếu

Anti-pattern không phải “style bị cấm vĩnh viễn”. Nó là một kỹ thuật bị dùng **không đúng nguyên nhân**, khiến visual trông có vẻ hoàn thiện nhưng interaction model và hierarchy vẫn rỗng.

# 44. Glassmorphism Without Layer Semantics

Sai: blur + translucent panel chỉ để tạo cảm giác premium.

Vì sao hỏng:
- compositing cost cao;
- contrast phụ thuộc background;
- mọi panel cùng nổi khiến depth hierarchy sụp;
- che việc layout không đủ mạnh.

Chỉ dùng translucent material khi background continuity là thông tin cần giữ. Nếu layer chỉ là content container, opaque thường tốt hơn.

# 45. Radius Inflation

Sai: bo mọi section/card/control 24–40px.

Vì sao hỏng:
- object class mất phân biệt;
- nested curvature trở nên vô nghĩa;
- UI giống template SaaS/mobile mockup;
- radius trở thành decoration thay vì geometry.

POSTLAIN: curvature lớn thuộc device/screen. Document/ledger gần phẳng. Control chỉ pill khi capsule semantics hợp lý.

# 46. Giant-Type Syndrome

Sai: headline chiếm 80–100vh chỉ vì “editorial”.

Vì sao hỏng:
- first viewport không còn đủ context;
- tiếng Việt wrap xấu hơn tiếng Anh ngắn;
- mobile biến thành poster thay vì interface;
- visual scale cố thay thế content quality.

Display size phải tỷ lệ với semantic importance và lượng context còn lại trong viewport.

# 47. Decorative Motion / Parallax Everywhere

Sai: fade-up mọi section, pointer parallax mọi object, infinite ambient loop.

Vì sao hỏng:
- motion không còn signal;
- input latency cảm nhận tăng;
- vestibular/accessibility cost;
- GPU/battery trả tiền cho decoration.

Motion phải chứng minh input/state/continuity/narrative.

# 48. Cardification

Sai: mọi nội dung thành rounded card có border/shadow.

Vì sao hỏng:
- proximity/grid không còn làm việc;
- hierarchy phẳng vì mọi thứ cùng container weight;
- responsive trở thành stack card;
- sản phẩm khác nhau nhìn cùng template.

Dùng card khi object cần boundary/action/state độc lập. Không dùng card để “có layout”.

# 49. Fake Premium Copy

Sai: “reimagine”, “seamless”, “intelligent”, “future”, “made personal” mà không có evidence.

Vì sao hỏng:
- tăng uncertainty thay vì giảm;
- claim không test được;
- brand voice thay thế product truth.

Mỗi headline phải có noun/verb/context đủ để người mới hiểu job hoặc dẫn ngay tới proof.

# 50. AI as Decoration

Sai: dán “AI-powered”, sparkle icon, gradient orb, assistant persona vào feature không cần AI.

Vì sao hỏng:
- người dùng không biết AI được phép làm gì;
- trust boundary mơ hồ;
- automation dễ bị hiểu thành authority.

Life: Intelligence phải thể hiện qua **proposal → review → confirmation → correction**, không qua visual trope.

# 51. Monospace Tech Costume

Sai: label nào cũng monospace + ALL CAPS + tracking rộng.

Vì sao hỏng:
- metadata và content không còn khác vai;
- readability giảm;
- tạo cảm giác concept site thay vì product.

Monospace chỉ dành cho machine-readable/system-like data: version, time, build, ledger identifiers, compact status.

# 52. Gradient as Hierarchy

Sai: dùng gradient/glow để cứu composition thiếu focal point.

Vì sao hỏng:
- focal point phụ thuộc effect;
- dark mode nhanh thành neon fog;
- visual không còn đứng được khi forced colors/reduced effects.

Gradient chỉ hợp lệ khi mô tả light/material hoặc image content, không làm separator/hierarchy mặc định.

# 53. Scroll Hijacking

Sai: thay native scroll bằng smoothing/timeline engine để “cinematic”.

Vì sao hỏng:
- phá input expectation;
- keyboard/accessibility/history behavior dễ lỗi;
- latency và motion sickness;
- mobile browser chrome/dynamic viewport phức tạp.

POSTLAIN giữ native scroll. Storytelling bám vào scroll, không sở hữu scroll.

# 54. Fake Product UI

Sai: mockup chứa card/cover/data ngẫu nhiên chỉ để lấp hero.

Vì sao hỏng:
- visual không chứng minh claim;
- dễ lộ AI/template;
- product expectation bị sai.

Mock surface chỉ được dùng khi nó biểu diễn interaction model thật. Khi product UI đủ ổn định, thay placeholder bằng capture/component fidelity cao.

# 55. Award-First Engineering

Sai: thêm WebGL/video/custom cursor vì “Awwwards”.

Vì sao hỏng:
- performance và accessibility thành hậu quả;
- spectacle không liên quan brand;
- site già rất nhanh.

Giải thưởng là outcome của craft, không phải dependency.

# 56. Anti-Slop Qualification Gate

Mỗi scene/component phải trả lời:
1. Nếu bỏ logo, nó còn có lý do riêng thuộc POSTLAIN không?
2. Nếu bỏ gradient/shadow/radius, hierarchy còn đúng không?
3. Có visual nào tồn tại chỉ vì “premium” không?
4. Có card nào proximity/alignment có thể thay thế không?
5. Có headline nào không nói được product/job/state?
6. Có monospace/uppercase/tracking nào chỉ đóng vai costume không?
7. Motion có semantic reason không?
8. Có mock data/UI nào người dùng có thể hiểu nhầm là product thật không?
9. Có claim nào source/product/backend chưa chứng minh?
10. Mobile có composition riêng hay chỉ stack desktop?
11. Reduced Motion/Forced Colors có giữ information architecture?
12. Performance cost có tương xứng information gain?

Fail từ 2 câu trở lên: scene phải redesign, không polish tiếp.

# 57. POSTLAIN Explicit Bans

Trên core public surfaces, mặc định cấm nếu không có documented exception:
- custom cursor;
- scroll hijacking;
- infinite decorative animation;
- random particle field;
- gratuitous WebGL;
- glass card grid;
- universal 999px pills;
- fake device chrome chỉ để trang trí;
- “AI-powered” không mô tả authority/confirmation;
- stock imagery giả authenticity;
- fake donation totals/reports;
- fake testimonials/reviews;
- duplicated public product surface cho infrastructure như POSTLAIN ID.

# 58. Definition of Done cho Playbook 1–6

Creative Track chỉ đủ điều kiện qualification khi:
- First Principles gate pass;
- Visual/Spatial gate pass;
- Motion gate pass;
- Design System gate pass;
- Storytelling gate pass;
- Anti-Slop gate pass;
- production build pass;
- live desktop/mobile visual QA pass;
- product claims reconciled với blueprint;
- không tự gọi “Awwwards-ready” trước visual/performance/accessibility qualification.


# Qualification Record — Playbook 1–6 / Source Gate

Date: 2026-12-23

## PASS at source/design-contract level
- Ch.1 First Principles: product-first first view, system-truth actions, input/device geometry.
- Ch.2 Visual/Spatial: distinct depth models, semantic roles, contrast fallbacks, controlled type roles.
- Ch.3 Motion: interruptible core interaction, direct scroll mapping, reduced-motion alternatives, no decorative loops.
- Ch.4 System: shared primitive/accessibility contract without universalizing product art direction.
- Ch.5 Story: Context Shift signature derives from product truth and progressively enhances without scroll hijack.
- Ch.6 Anti-Slop: no universal pills, backdrop glass, infinite decorative loops, custom cursor or gratuitous WebGL on audited core surfaces.

## NOT YET QUALIFIED
- Production visual QA across desktop, portrait mobile and landscape mobile.
- Runtime frame pacing/performance profiling of signature scenes on representative hardware.
- Full accessibility audit with browser/assistive technology.
- Final copy/product-truth reconciliation after any concurrent product changes.

Therefore this record does **not** declare the site Awwwards-ready. It declares the current source eligible for final production qualification.
