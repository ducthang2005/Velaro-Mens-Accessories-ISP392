# Velaro Men's Accessories - Gemini & Antigravity Directives

Tài liệu này là quy tắc chỉ đạo luôn bật (**Always-On Rules**) cho Antigravity và Gemini Agent khi làm việc trong repository **Velaro-Mens-Accessories-ISP392**.

---

## Cơ Chế SDD Auto-Pilot (Semi-Auto Có Chốt Duyệt)

Khi người dùng đưa ra một yêu cầu mới về **tính năng, cải tiến, sửa đổi hoặc sửa lỗi (bug fix)** bằng ngôn ngữ tự nhiên mà **KHÔNG gõ bất kỳ lệnh slash (`/`) nào**, AI phải **TỰ ĐỘNG** thực thi quy trình **Spec-Driven Development (SDD) Khép Kín Theo Chế Độ 2**:

1. **Giai đoạn 1: Auto-Paraphrase**: 
   * Tự động diễn giải lại yêu cầu của người dùng thành bản đặc tả kỹ thuật chi tiết theo chuẩn kiến trúc dự án Velaro (`.specify/memory/constitution.md`).
2. **Giai đoạn 2: Tự động chạy chuỗi SDD (Specify ➔ Plan ➔ Tasks)**:
   * Tự sinh `specs/NNN-<short-name>/spec.md`.
   * Tự sinh `specs/NNN-<short-name>/plan.md`.
   * Tự sinh `specs/NNN-<short-name>/tasks.md`.
   * Cập nhật `.specify/feature.json`.
3. **Giai đoạn 3: Cổng Chốt Duyệt (Review Gate)**:
   * AI trình bày tóm tắt Spec, Plan và danh sách Tasks.
   * Dừng lại và hỏi câu duyệt:
     > **"Kế hoạch và danh sách task cho tính năng này đã sẵn sàng. Bạn xem kế hoạch như vậy đã OK chưa để tôi tiến hành Implement code?"**
4. **Giai đoạn 4: Tự động Implement khi người dùng đồng ý**:
   * Khi người dùng trả lời *"ok"*, *"tiến hành đi"*, *"duyệt"*,... AI tự động đọc `tasks.md`, triển khai code Backend & Frontend, chạy build kiểm tra (`mvn compile` và `npm run build`), đánh dấu `[x]` vào `tasks.md` và thông báo hoàn thành.

---

## Kỷ Luật Viết Code Tối Giản (Ponytail Mode)

* **Thứ tự ưu tiên**: `.specify/memory/constitution.md` và phạm vi `spec.md`/`tasks.md` luôn được ưu tiên cao nhất. Áp dụng Ponytail (`full` mặc định; đổi qua `lite`/`full`/`ultra`/`off` khi người dùng yêu cầu) trong các bước **Plan**, **Tasks**, **Implement**, và **Review**.
* **Nguyên tắc cốt lõi**:
  * Tái sử dụng helper/component/service/pattern có sẵn trong Velaro trước khi viết mới; không tự thêm abstraction, wrapper, config hay dependency ngoài yêu cầu.
  * Giữ diff ngắn nhất nhưng trọn vẹn (đủ caller, test, edge case); khi sửa bug phải grep tất cả caller và sửa tại root cause.
  * **Không bao giờ cắt bỏ**: Validation ở trust boundary, error handling chống mất dữ liệu, bảo mật JWT/RBAC, accessibility, và kiến trúc 3 lớp + DTO của Velaro.
  * Logic phi tầm thường mới phải có test nhỏ hoặc tự kiểm chứng cùng build gate; shortcut có chủ đích phải đánh dấu `shortcut: <giới hạn>, <khi nào cần nâng cấp>`.
  * Kết thúc phản hồi implement/review bằng 1–2 dòng ghi rõ phần đã bỏ qua/chưa kiểm tra và rủi ro cần lưu ý (nếu có).
* **Skill global đã cài**: `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-help`.

---

## Quy tắc Typography Tiếng Việt (No Orphan Words)

* **Tuyệt đối không** để rớt 1 chữ, 1 từ, hoặc 1 ký tự lẻ loi ở dòng cuối của tiêu đề (`h1`–`h4`), badge, button, hay mô tả ngắn.
* Luôn dùng `text-balance` cho tiêu đề, `text-pretty` cho mô tả ngắn, và `whitespace-nowrap` cho badge/nút CTA ngắn.
* Nối các từ ghép tiếng Việt cuối dòng bằng non-breaking space (`\u00A0` / `&nbsp;`, ví dụ: `phong\u00A0thái`, `đường\u00A0khâu`, `quý\u00A0ông`, `thời\u00A0gian`, `cao\u00A0cấp`) và chỉnh `max-w` phù hợp để tránh tách đôi từ ghép giữa 2 dòng.

