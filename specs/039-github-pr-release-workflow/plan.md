# Implementation Plan: GitHub Pull Request Promotion Workflow (`dev -> main -> production`)

**Spec**: `specs/039-github-pr-release-workflow/spec.md`  
**Target Repo**: `https://github.com/ducthang2005/Velaro-Mens-Accessories-ISP392` (`@ducthang2005`)

---

## 1. Kiến trúc luồng phát hành (`dev -> main -> production`)

```
[dev (tích hợp tính năng)]
       │
       │  PR #1: dev ──▶ main  (Merge commit, KHÔNG Squash)
       │  Checks: Enforce Branch Promotion Flow + Backend CI + Frontend CI + Security/Infra CI
       ▼
[main (staging / pre-release chuẩn)]
       │
       │  PR #2: main ──▶ production  (Merge commit, KHÔNG Squash)
       │  Checks: Enforce Branch Promotion Flow + Backend CI + Frontend CI + Security/Infra CI
       ▼
[production (Auto Deploy)]
       ├── backend-ci.yml  (push to production -> Docker Hub & Render hook)
       └── frontend-ci.yml (push to production -> Wrangler deploy Cloudflare Workers)
```

### Ba điểm chốt quan trọng cho Solo Developer
1. **`Required approvals = 0` trong GitHub Rulesets**: GitHub không cho phép tác giả tự Approve PR của chính mình. Đặt `0` kết hợp bật **Require a pull request before merging** + **Require status checks to pass** giúp bạn vẫn bắt buộc đi qua PR + CI xanh mới merge được, mà không bị kẹt nút Merge.
2. **Dùng `Merge commit` (tắt `Squash` / `Rebase` trên `main` và `production`)**: Với cặp nhánh sống lâu dài (`dev` → `main` → `production`), Squash tạo commit hash mới khác lịch sử gốc ở `dev`, khiến lần PR tiếp theo dễ lặp lại merge conflict ở các file đã sửa từ đợt trước.
3. **Bỏ `paths:` ở `pull_request` trong `backend-ci.yml` và `frontend-ci.yml`**: Khi bật `Require status checks to pass` trong GitHub Rulesets, nếu một PR chỉ sửa README hoặc Nginx mà workflow bị skip bởi `paths:`, GitHub sẽ kẹt mãi ở trạng thái `Expected — Waiting for status to be reported`. Vì vậy giữ `paths:` ở `push`, còn `pull_request` luôn chạy đầy đủ.

---

## 2. Chi tiết các file sẽ tạo và cập nhật

| File | Hành động | Nội dung chính |
|---|---|---|
| `.github/workflows/pr-branch-guard.yml` | Tạo mới | Job `Enforce Branch Promotion Flow`: kiểm tra `github.base_ref` & `github.head_ref`; `main` chỉ cho `dev` hoặc `hotfix/*`; `production` chỉ cho `main` |
| `.github/workflows/backend-ci.yml` | Chỉnh sửa | Giữ `paths:` ở `push:`; gỡ `paths:` khỏi `pull_request:` (`branches: ["main", "master", "dev", "production"]`) |
| `.github/workflows/frontend-ci.yml` | Chỉnh sửa | Giữ `paths:` ở `push:`; gỡ `paths:` khỏi `pull_request:` (`branches: ["main", "master", "dev", "production"]`) |
| `.github/PULL_REQUEST_TEMPLATE.md` | Tạo mới | Mẫu PR tiếng Việt chuẩn Velaro: chọn luồng PR, mô tả SDD (`specs/NNN-...`), checklist Backend/Frontend/Security/Env Production, rollback |
| `.github/CODEOWNERS` | Tạo mới | Gán quyền sở hữu mặc định `* @ducthang2005` |
| `.github/RELEASE_FLOW.md` | Tạo mới | Sổ tay chi tiết từng bước cài GitHub Rulesets trên web UI (cho `main` & `production`), 5 tên status checks chính xác cần chọn, quy tắc Merge commit và link tạo PR nhanh |

---

## 3. Kế hoạch kiểm chứng (Verification)
Sau khi User duyệt ở Review Gate và thực hiện Stage 4:
1. Kiểm tra cú pháp YAML toàn bộ `.github/workflows/*.yml` (bằng Python `yaml.safe_load` / Ruby `YAML.load_file` hoặc `docker compose` check tùy công cụ có sẵn trên máy).
2. Kiểm tra `git diff` xác nhận đúng phạm vi thay đổi ở `.github/`, không làm thay đổi logic deploy production (`push` to `refs/heads/production`).
3. Đánh dấu `[x]` toàn bộ trong `specs/039-github-pr-release-workflow/tasks.md`.
4. Hướng dẫn chi tiết thao tác mở PR đầu tiên từ `dev` → `main` (`5e9e2ad` đang đi trước `main` 6 commit) rồi `main` → `production`.
