# Velaro Men's Accessories — Claude Code Directives

Tài liệu này đồng bộ toàn bộ quy tắc luôn bật từ [AGENTS.md](./AGENTS.md), [GEMINI.md](./GEMINI.md) và `.specify/memory/constitution.md` cho **Claude Code** khi làm việc trong repository **Velaro-Mens-Accessories-ISP392**.

---

## 1. Cơ Chế SDD Auto-Pilot (Semi-Auto Có Chốt Duyệt)

Khi người dùng đưa ra yêu cầu mới về **tính năng, cải tiến, sửa đổi hoặc sửa lỗi (bug fix)** bằng ngôn ngữ tự nhiên (không gõ lệnh slash `/`):

1. **Auto-Paraphrase**: Diễn giải lại yêu cầu thành bản đặc tả kỹ thuật chi tiết theo chuẩn `.specify/memory/constitution.md` (Spring Boot 3, Java 17, React 19, Tailwind CSS, PostgreSQL, Brevo, Cloudflare R2, GHN, VNPay).
2. **Tự động chạy chuỗi SDD (Specify ➔ Plan ➔ Tasks)**: Sinh `specs/NNN-<short-name>/spec.md`, `plan.md`, `tasks.md` và cập nhật `.specify/feature.json`.
3. **Cổng Chốt Duyệt (Review Gate — BẮT BUỘC DỪNG LẠI)**: Trình bày tóm tắt Spec, Plan, Tasks và hỏi duyệt:
   > **"Kế hoạch và danh sách task cho tính năng này đã sẵn sàng. Bạn xem kế hoạch như vậy đã OK chưa để tôi tiến hành Implement code?"**
4. **Implement khi người dùng đồng ý**: Đọc `tasks.md`, triển khai code Backend & Frontend, chạy build kiểm tra (`mvn compile` và `npm run build`), đánh dấu `[x]` vào `tasks.md` và báo cáo hoàn tất.

*Ngoại lệ*: không kích hoạt khi người dùng chỉ hỏi giải thích, kiểm tra log/env, review ngắn hoặc chạy lệnh CLI cụ thể.

---

## 2. Kỷ Luật Viết Code Tối Giản (Ponytail Mode)

* **Thứ tự ưu tiên**: `.specify/memory/constitution.md` và phạm vi `spec.md`/`tasks.md` luôn ưu tiên cao nhất. Áp dụng Ponytail (`full` mặc định; đổi qua `lite`/`full`/`ultra`/`off` khi người dùng yêu cầu) trong các bước **Plan**, **Tasks**, **Implement**, và **Review**.
* Tái sử dụng helper/component/service/pattern có sẵn trong Velaro trước khi viết mới; không tự thêm abstraction, wrapper, config hay dependency ngoài yêu cầu.
* Giữ diff ngắn nhất nhưng trọn vẹn (đủ caller, test, edge case); khi sửa bug phải grep tất cả caller và sửa tại root cause.
* **Không bao giờ cắt bỏ**: Validation ở trust boundary, error handling chống mất dữ liệu, bảo mật JWT/RBAC, accessibility, và kiến trúc 3 lớp + DTO của Velaro.
* Logic phi tầm thường mới phải có test nhỏ hoặc tự kiểm chứng cùng build gate; shortcut có chủ đích phải đánh dấu `shortcut: <giới hạn>, <khi nào cần nâng cấp>`.
* Kết thúc phản hồi implement/review bằng 1–2 dòng ghi rõ phần đã bỏ qua/chưa kiểm tra và rủi ro cần lưu ý (nếu có).

---

## 3. Quy tắc Typography Tiếng Việt — Chống rớt 1 chữ/từ (No Orphan Words)

* **Tuyệt đối không** để rớt lại 1 chữ, 1 từ, hoặc 1 ký tự đơn lẻ ở dòng cuối của tiêu đề (`h1`–`h4`), badge, button, hay mô tả ngắn.
* Luôn dùng `text-balance` (`text-wrap: balance`) cho tiêu đề, `text-pretty` (`text-wrap: pretty`) cho đoạn mô tả ngắn, và `whitespace-nowrap` cho badge/nút CTA ngắn.
* Nối các từ ghép tiếng Việt cuối dòng bằng non-breaking space (`\u00A0` / `&nbsp;`, ví dụ: `phong\u00A0thái`, `đường\u00A0khâu`, `quý\u00A0ông`, `thời\u00A0gian`, `cao\u00A0cấp`) và chỉnh `max-w` phù hợp để tránh tách đôi từ ghép giữa 2 dòng.
* Khi thiết lập hoặc chỉnh CSS gốc của dự án frontend, ưu tiên thêm `h1, h2, h3, h4 { text-wrap: balance; }` và `p { text-wrap: pretty; }` trong base layer.
