# Feature Specification: GitHub Pull Request Promotion Workflow (`dev -> main -> production`)

**Feature Branch**: `dev` (`specs/039-github-pr-release-workflow`)  
**Status**: Draft — Pending Review Gate  

## Mục tiêu & Phạm vi (Purpose & Scope)
Thiết lập quy trình phát hành qua GitHub Pull Request chuẩn công nghiệp theo chuỗi thăng hạng **`dev` → `main` → `production`** cho dự án **Velaro Men's Accessories** (`ducthang2005/Velaro-Mens-Accessories-ISP392`), được tinh chỉnh phù hợp cho mô hình **Solo Developer** (1 thành viên duy nhất) nhằm thực hành đúng kỷ luật CI/CD, tránh push trực tiếp làm hỏng nhánh chính và không bị tự khóa quyền merge.

---

## User Stories

### US1 — Tự động chặn Pull Request sai luồng nhánh (`pr-branch-guard`)
Là người duy trì repository, tôi muốn hệ thống CI tự động kiểm tra nhánh nguồn và nhánh đích của mỗi Pull Request nhắm vào `main` hoặc `production`, để không ai (kể cả chính tôi khi thao tác nhầm) có thể mở PR đẩy thẳng từ `dev` sang `production` mà bỏ qua bước tích hợp trên `main`.

- **Acceptance Criteria**:
  1. Khi có Pull Request vào `main`, kiểm tra tự động chỉ cho phép nhánh nguồn là `dev` hoặc `hotfix/*`; các nhánh khác bị báo lỗi rõ ràng.
  2. Khi có Pull Request vào `production`, kiểm tra tự động chỉ cho phép nhánh nguồn là `main`; mở PR từ `dev` hoặc nhánh khác thẳng vào `production` sẽ bị fail check.

### US2 — Đảm bảo Required Status Checks luôn báo trạng thái trên mọi PR
Là người sở hữu repository sử dụng GitHub Rulesets, tôi muốn các job CI kiểm tra Backend và Frontend luôn chạy và gửi kết quả trạng thái về mọi Pull Request vào `main`/`production`, kể cả khi PR chỉ sửa tài liệu, Docker hoặc file cấu hình, để PR không bị treo vĩnh viễn ở trạng thái chờ check.

- **Acceptance Criteria**:
  1. Trigger `pull_request` của workflow Backend và Frontend không bị bỏ qua bởi bộ lọc `paths:`, luôn báo đủ trạng thái kiểm tra về GitHub.
  2. Trigger `push` vẫn giữ bộ lọc `paths:` để các lần commit thông thường trên nhánh phát triển tiết kiệm thời gian chạy CI.

### US3 — Chuẩn hóa mẫu Pull Request, quyền sở hữu và sổ tay cấu hình Rulesets cho Solo Dev
Là developer làm việc độc lập muốn rèn quy trình Git chuyên nghiệp, tôi muốn có mẫu PR rõ ràng, khai báo `CODEOWNERS` và tài liệu hướng dẫn từng bước thiết lập GitHub Rulesets trên web UI (với `Required approvals = 0` và chiến lược `Merge commit`), để mỗi lần phát hành từ `dev` → `main` → `production` diễn ra nhất quán và không phát sinh xung đột lịch sử lặp lại.

- **Acceptance Criteria**:
  1. Mọi PR mở mới tự động điền sẵn checklist kiểm tra (Backend, Frontend, Security/Infra, Env Production, Rollback).
  2. Khai báo chủ sở hữu mặc định cho toàn bộ repository.
  3. Tài liệu hướng dẫn nêu chính xác các bước bật Rulesets trên GitHub cho `main` và `production`, giải thích rõ lý do đặt `Required approvals = 0` (GitHub cấm tự approve PR của chính mình) và chọn `Merge commit` thay vì `Squash`.

---

## Functional Requirements
- **FR-001**: Hệ thống phải kiểm tra hợp lệ luồng nhánh cho mọi Pull Request nhắm tới `main` (chỉ nhận `dev` hoặc `hotfix/*`) và `production` (chỉ nhận `main`).
- **FR-002**: Workflow CI của Backend và Frontend phải luôn thực thi khi mở/cập nhật Pull Request nhắm tới nhánh bảo vệ, không bị bỏ qua do bộ lọc đường dẫn file ở sự kiện `pull_request`.
- **FR-003**: Bộ lọc đường dẫn `paths:` vẫn được giữ lại ở sự kiện `push` để giữ nguyên hiệu quả CI/CD khi đẩy code thường nhật hoặc deploy trên `production`.
- **FR-004**: Repository phải cung cấp Pull Request Template thống nhất, file `CODEOWNERS` gán cho `@ducthang2005`, và tài liệu hướng dẫn cấu hình GitHub Rulesets kèm link tạo nhanh PR `dev -> main` và `main -> production`.

---

## Success Criteria (Measurable)
- **SC-001**: 100% file workflow trong `.github/workflows/` hợp lệ cú pháp YAML và cấu hình đúng luồng trigger cho `pull_request` và `push`.
- **SC-002**: PR từ `dev` vào `production` bị check bảo vệ nhánh từ chối ngay ở bước kiểm tra đầu tiên (`exit 1`), trong khi PR `dev -> main` và `main -> production` vượt qua check hợp lệ.
- **SC-003**: Toàn bộ 5 Required Status Checks có thể hoàn tất và báo xanh trên mọi PR hợp lệ mà không bị treo vì `paths:` filter.
- **SC-004**: Quy trình solo developer có thể mở, đợi CI xanh và merge PR bằng nút Merge thông thường mà không cần quyền bypass phê duyệt.
