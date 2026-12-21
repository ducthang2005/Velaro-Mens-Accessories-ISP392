# Quy trình Pull Request & Release (`dev` → `main` → `production`)

Tài liệu hướng dẫn cấu hình **GitHub Rulesets** và vận hành luồng Pull Request cho **Solo Developer** (`@ducthang2005`) trên repository [`ducthang2005/Velaro-Mens-Accessories-ISP392`](https://github.com/ducthang2005/Velaro-Mens-Accessories-ISP392).

---

## 1. Kiến trúc nhánh & Quy tắc thăng hạng

| Luồng PR | Hợp lệ? | Cơ chế kiểm soát | Hành động sau khi Merge |
|---|---|---|---|
| `dev` → `main` | ✅ Có | `Enforce Branch Promotion Flow` + Full CI | Cập nhật `main` (staging chuẩn) |
| `hotfix/*` → `main` | ✅ Có | `Enforce Branch Promotion Flow` + Full CI | Đưa bản vá lên `main` trước khi release |
| `main` → `production` | ✅ Có | `Enforce Branch Promotion Flow` + Full CI | Tự động chạy deploy Docker/Render (BE) & Cloudflare Workers (FE) |
| `dev` → `production` | ❌ **Chặn** | Fail ngay ở job `Enforce Branch Promotion Flow` | Bắt buộc phải qua `main` trước |

---

## 2. Cấu hình GitHub Rulesets trên Web UI (Làm 1 lần)

Vào **Settings → Rules → Rulesets**:  
https://github.com/ducthang2005/Velaro-Mens-Accessories-ISP392/settings/rules

Bấm **New ruleset → New branch ruleset** và thiết lập:
1. **Ruleset Name**: `Protect main & production (Solo PR Flow)`
2. **Enforcement status**: `Active`
3. **Target branches** → **Add target → Include by pattern**:
   - `main`
   - `production`
4. **Branch rules** (tích chọn các mục sau):
   - ✅ **Restrict deletions** (Cấm xóa nhánh `main` / `production`)
   - ✅ **Block force pushes** (Cấm `git push --force`)
   - ✅ **Require a pull request before merging**:
     - Đặt **Required approvals = `0`**
     - *Vì sao là `0`?* GitHub **cấm tác giả tự Approve PR của chính mình**. Khi bạn làm một mình, đặt `0` vẫn **bắt buộc mọi thay đổi phải mở Pull Request**, không push thẳng được vào `main`/`production`, đồng thời bạn có thể tự merge ngay sau khi CI báo xanh mà không cần bypass rule.
     - *(Tùy chọn)* Tích **Allowed merge methods** → chỉ chọn **Merge** (tắt Squash và Rebase) để giữ lịch sử commit đồng nhất giữa `dev`, `main` và `production`, tránh conflict lặp lại ở các đợt PR kế tiếp.
   - ✅ **Require status checks to pass** *(tích sau khi mở PR đầu tiên để các tên check xuất hiện trong danh sách tìm kiếm của GitHub)*:
     - ✅ **Require branches to be up to date before merging**
     - Chọn đủ **5 checks** sau:
       1. `Enforce Branch Promotion Flow`
       2. `Backend JUnit 5 Tests`
       3. `Lint, Test & Build Frontend`
       4. `Gitleaks Secret Scan`
       5. `Validate Docker Compose & Nginx Configs`
5. Bấm **Create** để lưu Ruleset.

> **Lưu ý về Bypass list**: Bạn có thể giữ trống hoặc không tự bypass để rèn đúng kỷ luật đợi CI xanh trước khi Merge.

---

## 3. Quy trình mở Pull Request chuẩn mỗi lần phát hành

### Bước 1: Tích hợp `dev` → `main`
1. Push mọi thay đổi ở local lên `origin dev`:
   ```powershell
   git push origin dev
   ```
2. Mở PR `dev` → `main` tại link:  
   https://github.com/ducthang2005/Velaro-Mens-Accessories-ISP392/compare/main...dev
3. Điền checklist trong Pull Request Template, bấm **Create pull request**.
4. Tự review lại tab **Files changed**, đợi cả 5 CI checks xanh.
5. Bấm **Merge pull request** → chọn **Create a merge commit**.

### Bước 2: Phát hành `main` → `production`
1. Sau khi `dev` → `main` đã merge, mở PR `main` → `production` tại link:  
   https://github.com/ducthang2005/Velaro-Mens-Accessories-ISP392/compare/production...main
2. Kiểm tra lại checklist (đặc biệt là mục biến môi trường Production / Flyway nếu có).
3. Đợi 5 CI checks xanh hoàn toàn.
4. Bấm **Merge pull request** → chọn **Create a merge commit** để kích hoạt `backend-ci.yml` và `frontend-ci.yml` tự động deploy lên Production.

### Bước 3: Đồng bộ lại máy local (khuyên dùng sau mỗi đợt release)
```powershell
git checkout main
git pull origin main
git checkout dev
git merge main
git push origin dev
```
