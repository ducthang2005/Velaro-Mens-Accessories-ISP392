---
name: "speckit-autopilot"
description: "Tự động điều phối toàn bộ chu trình SDD SpecKit (Paraphrase -> Specify -> Plan -> Tasks -> Review Gate -> Implement) mà không cần người dùng gõ từng lệnh slash."
compatibility: "Requires spec-kit project structure with .specify/ directory"
metadata:
  author: "Velaro Engineering"
  version: "1.0.0"
---

# SpecKit Auto-Pilot (Semi-Auto Review Gate)

Skill này điều phối chu trình Spec-Driven Development khép kín từ một câu yêu cầu tự nhiên của người dùng.

## Execution Workflow

### Step 1: Auto-Paraphrase
- Tiếp nhận câu lệnh tự nhiên của người dùng.
- Tự động viết lại thành bản đặc tả kỹ thuật chuẩn, xác định rõ:
  - Actor & Use Case
  - Backend impact (Entity, DTO, Service, Controller, Security)
  - Frontend impact (Component, State, Router, Tailwind)
  - Tuân thủ `.specify/memory/constitution.md`

### Step 2: Auto-Specify
- Xác định feature short name (2-4 từ, ví dụ: `product-review-image`).
- Chạy script tạo thư mục feature:
  `powershell -ExecutionPolicy Bypass -File .specify/scripts/powershell/create-new-feature.ps1 -Json -ShortName "<short-name>" "<paraphrased description>"`
- Viết `spec.md` vào thư mục `specs/NNN-<short-name>/spec.md`.
- Ghi `{"feature_directory": "specs/NNN-<short-name>"}` vào `.specify/feature.json`.

### Step 3: Auto-Plan
- Chạy script:
  `powershell -ExecutionPolicy Bypass -File .specify/scripts/powershell/setup-plan.ps1 -Json`
- Viết `plan.md` vào thư mục feature.

### Step 4: Auto-Tasks
- Chạy script:
  `powershell -ExecutionPolicy Bypass -File .specify/scripts/powershell/setup-tasks.ps1 -Json`
- Viết `tasks.md` vào thư mục feature.

### Step 5: Review Gate (Chốt duyệt)
- Tóm tắt ngắn gọn:
  - **Mô tả kỹ thuật đã chuẩn hóa**
  - **Kiến trúc giải pháp** (API, UI, Database)
  - **Danh sách các task chính**
- Dừng lại và hỏi người dùng:
  > **"Kế hoạch và danh sách task cho tính năng này đã sẵn sàng. Bạn xem kế hoạch như vậy đã OK chưa để tôi tiến hành Implement code?"**

### Step 6: Auto-Implement (Khi có xác nhận)
- Khi người dùng phản hồi đồng ý ("ok", "tiến hành đi", "triển khai", "yes"):
- Thực thi lần lượt các task trong `tasks.md`.
- Chạy build kiểm tra:
  - Backend: `powershell -Command "cd velaro-backend/velaro-backend; ./mvnw test-compile"`
  - Frontend: `powershell -Command "cd velaro-frontend; npm run build"`
- Đánh dấu `[x]` các task đã hoàn thành trong `tasks.md`.
- Báo cáo kết quả và hướng dẫn kiểm thử cho người dùng.

