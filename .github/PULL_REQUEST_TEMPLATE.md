## 1. Luồng Pull Request
<!-- Đánh dấu [x] vào đúng luồng PR của bạn -->
- [ ] `dev` → `main` (Tích hợp tính năng / bản vá vào nhánh chuẩn staging)
- [ ] `main` → `production` (Phát hành lên Production)
- [ ] `hotfix/*` → `main` (Sửa lỗi khẩn cấp)

> **Lưu ý**: Chỉ sử dụng **Create a merge commit** (không dùng Squash/Rebase) khi merge giữa `dev`, `main` và `production` để giữ đồng nhất lịch sử commit.

---

## 2. Tóm tắt thay đổi & SDD Specs
- **Mô tả ngắn gọn**:
- **SDD Spec liên quan** (nếu có): `specs/NNN-...`

---

## 3. Checklist kiểm tra trước khi Merge
- [ ] **Backend**: `./mvnw test` / `test-compile` chạy pass trên máy hoặc CI (`Backend JUnit 5 Tests`)
- [ ] **Frontend**: `npm run lint` (`0` errors), `npm test`, `npm run build` đều xanh (`Lint, Test & Build Frontend`)
- [ ] **Security & Infra**: Không lộ key/secret trong diff (`Gitleaks Secret Scan`), cấu hình Docker/Nginx hợp lệ (`Validate Docker Compose & Nginx Configs`)
- [ ] **Production Env / DB** *(nếu là PR `main` → `production`)*: Đã đối chiếu biến môi trường trên Koyeb/Render/Cloudflare & Flyway migration

---

## 4. Kế hoạch Rollback (nếu phát sinh lỗi sau khi merge)
- Cách hoàn tác nhanh nếu có sự cố (ví dụ: revert merge commit trên GitHub / giữ nguyên bản trước trên Koyeb & Cloudflare):
