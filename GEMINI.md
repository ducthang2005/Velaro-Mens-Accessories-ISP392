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

