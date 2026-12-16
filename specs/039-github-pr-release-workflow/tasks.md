# Tasks: GitHub Pull Request Promotion Workflow (`dev -> main -> production`)

- [x] [T001] [US1] Tạo workflow `.github/workflows/pr-branch-guard.yml` chặn PR sai luồng (`main` chỉ nhận từ `dev` hoặc `hotfix/*`; `production` chỉ nhận từ `main`)
- [x] [T002] [US2] Cập nhật `.github/workflows/backend-ci.yml` và `.github/workflows/frontend-ci.yml` bỏ `paths:` filter ở trigger `pull_request` (giữ nguyên ở `push:`) để Required Status Checks không bị treo
- [x] [T003] [US3] Tạo `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS` và tài liệu hướng dẫn `.github/RELEASE_FLOW.md` (cấu hình GitHub Rulesets chuẩn cho solo dev với `Required approvals = 0` và `Merge commit`)
- [x] [T004] [VERIFY] Kiểm tra cú pháp YAML toàn bộ workflow trong `.github/workflows/`, đánh dấu `[x]` trong `tasks.md` và hướng dẫn mở PR đầu tiên `dev -> main -> production`
