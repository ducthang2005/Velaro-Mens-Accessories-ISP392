# Velaro Men's Accessories - Autonomous Agent Directives

Tài liệu này là quy tắc chỉ đạo luôn bật (**Always-On Rules**) cho AI Agents (Antigravity, Gemini, GitHub Copilot) khi làm việc trong repository **Velaro-Mens-Accessories-ISP392**.

---

## 1. Cơ Chế SDD Auto-Pilot (Semi-Auto Có Chốt Duyệt)

Khi người dùng đưa ra một yêu cầu mới về **tính năng, cải tiến, sửa đổi hoặc sửa lỗi (bug fix)** bằng ngôn ngữ tự nhiên (Tiếng Việt hoặc Tiếng Anh) mà **KHÔNG gõ bất kỳ lệnh slash (`/`) nào**, AI phải **TỰ ĐỘNG** thực thi quy trình **Spec-Driven Development (SDD) Khép Kín Theo Chế Độ 2** như sau:

```
[Prompt tự nhiên của User]
           │
           ▼
[Giai đoạn 1: Auto-Paraphrase] ── Chuẩn hóa yêu cầu theo kiến trúc Velaro & Constitution
           │
           ▼
[Giai đoạn 2: Tự động chạy Specify ➔ Plan ➔ Tasks]
     ├── Bước 1: Sinh specs/NNN-<short-name>/spec.md
     ├── Bước 2: Sinh specs/NNN-<short-name>/plan.md (kèm contracts / data-model nếu cần)
     └── Bước 3: Sinh specs/NNN-<short-name>/tasks.md
           │
           ▼
[Giai đoạn 3: CỔNG CHỐT DUYỆT (Review Gate)]
     └── Tóm tắt Kế hoạch & Danh sách Task ➔ DỪNG LẠI và hỏi duyệt người dùng.
           │
    (Người dùng gật đầu: "OK", "Tiến hành đi", "Triển khai",...)
           │
           ▼
[Giai đoạn 4: Tự động Implement & Build Verification]
     ├── Thực thi code tuần tự từng task từ Backend đến Frontend
     ├── Kiểm tra build: mvn compile & npm run build
     └── Đánh dấu hoàn tất [x] trong tasks.md và báo cáo kết quả
```

---

## 2. Chi Tiết Các Giai Đoạn Thực Thi

### Giai đoạn 1: Auto-Paraphrase (Tự động chuẩn hóa Prompt)
* Phân tích câu lệnh của người dùng, xác định rõ: Mục tiêu nghiệp vụ, Người dùng đích (Customer / Staff / Manager / Admin), Tác động Backend & Frontend.
* Paraphrase lại thành bản đặc tả kỹ thuật chuẩn xác, bám sát các nguyên tắc trong `.specify/memory/constitution.md` (Spring Boot 3, Java 17, React 19, Tailwind CSS, PostgreSQL, Brevo API, Cloudflare R2, GHN, VNPay).

### Giai đoạn 2: Tự động sinh chuỗi tài liệu SDD
1. **Specify (`spec.md`)**:
   * Chạy script `.specify/scripts/powershell/create-new-feature.ps1` (hoặc tính toán số thứ tự kế tiếp `specs/NNN-<short-name>/`).
   * Viết file `specs/NNN-<short-name>/spec.md` với đầy đủ User Stories, Functional Requirements, Success Criteria (Measurable, Technology-agnostic).
   * Lưu đường dẫn vào `.specify/feature.json`.
2. **Plan (`plan.md`)**:
   * Chạy `.specify/scripts/powershell/setup-plan.ps1 -Json`.
   * Lập kiến trúc kỹ thuật: Data Model, API Endpoints DTOs, Component UI, Security checks.
3. **Tasks (`tasks.md`)**:
   * Chạy `.specify/scripts/powershell/setup-tasks.ps1 -Json`.
   * Lập danh sách task phụ thuộc: Phase 1 Setup, Phase 2 Foundational, Phase 3+ User Stories (với format `- [ ] [Txxx] [USx] Mô tả chi tiết`).

### Giai đoạn 3: Cổng Chốt Duyệt (Review Gate) - BẮT BUỘC DỪNG LẠI
Sau khi sinh xong `spec.md`, `plan.md`, `tasks.md`, AI **PHẢI DỪNG LẠI**, không được tự ý viết code ngay. AI xuất ra phản hồi:
1. Bản tóm tắt Paraphrase yêu cầu kỹ thuật.
2. Tóm tắt Kế hoạch kiến trúc (`plan.md`) và Danh sách các task chính (`tasks.md`).
3. Đặt câu hỏi chốt duyệt:
   > **"Kế hoạch và danh sách task cho tính năng này đã sẵn sàng. Bạn xem kế hoạch như vậy đã OK chưa để tôi tiến hành Implement code?"**

### Giai đoạn 4: Tự Động Implement (Khi người dùng phê duyệt)
Khi người dùng phản hồi đồng ý (ví dụ: *"ok"*, *"triển khai đi"*, *"tiến hành đi"*, *"duyệt"*, *"yes"*,...):
1. Đọc lại `tasks.md` của tính năng hiện tại (`.specify/feature.json`).
2. Triển khai code chuẩn chỉ theo Hiến pháp dự án:
   * **Backend**: Entity ➔ DTO ➔ Repository ➔ Service ➔ Controller (không expose entity).
   * **Frontend**: Constants ➔ API Service (`api.js`) ➔ Components / Pages ➔ Router.
3. Chạy xác minh:
   * Backend: `powershell -Command "cd velaro-backend/velaro-backend; ./mvnw test-compile"` (hoặc `compile`).
   * Frontend: `powershell -Command "cd velaro-frontend; npm run build"`.
4. Cập nhật trạng thái các task trong `tasks.md` thành `[x]`.
5. Báo cáo hoàn tất kèm hướng dẫn kiểm thử.

---

## 3. Ngoại Lệ (Khi Nào Không Chạy SDD Auto-Pilot)
AI **KHÔNG** kích hoạt SDD Auto-Pilot khi người dùng chỉ:
* Đặt câu hỏi giải thích code, hỏi kiến thức, hỏi thông tin dự án.
* Yêu cầu kiểm tra log, kiểm tra biến môi trường hoặc review code ngắn gọn.
* Yêu cầu chạy một lệnh CLI cụ thể (ví dụ: "chạy git status", "build thử backend").

