# Tasks: Hiển thị rõ ràng nút Đăng nhập & Đăng ký cho Guest trên Navbar

**Input**: Design documents from `/specs/014-navbar-guest-auth-buttons/`
**Prerequisites**: `plan.md`, `spec.md`

---

## Phase 1: Setup & Preparation

- [x] [T001] Rà soát `velaro-frontend/src/components/layout/Navbar.jsx` và `velaro-frontend/src/constants/routes.js` để xác nhận import icon (`LogIn` từ `lucide-react`) và hằng số `ROUTES.LOGIN`, `ROUTES.REGISTER`.

---

## Phase 2: User Story 1 — Desktop Navbar Guest Auth Buttons (P1)

- [x] [T002] [US1] Cập nhật khu vực Right Controls trong `velaro-frontend/src/components/layout/Navbar.jsx`: tách điều kiện `user ? (...) : (...)`, thay nút `"Tài khoản"` khi `!user` bằng cụm 2 nút `<Link>` **"Đăng nhập"** (`ROUTES.LOGIN`) và **"Đăng ký"** (`ROUTES.REGISTER`) theo phong cách Luxury Velaro (hỗ trợ đầy đủ Light/Dark mode, `whitespace-nowrap`, `shrink-0`).

---

## Phase 3: User Story 2 — Mobile Drawer Guest Auth Buttons (P2)

- [x] [T003] [US2] Cập nhật phần cuối Mobile Navigation Drawer trong `velaro-frontend/src/components/layout/Navbar.jsx`: khi `!user`, hiển thị lưới 2 nút **"Đăng nhập"** và **"Đăng ký"** rõ ràng và tự đóng drawer (`setIsMobileOpen(false)`) khi click.

---

## Phase 4: User Story 3 — Regression Check & Build Verification (P3)

- [x] [T004] [US3] Xác nhận nhánh đã đăng nhập (`user !== null`) trên cả Desktop và Mobile trong `velaro-frontend/src/components/layout/Navbar.jsx` giữ nguyên 100% logic hiển thị `userDisplayName`, `userRoleLabel`, dropdown menu và nút Đăng xuất.
- [x] [T005] Chạy xác minh build Frontend (`npm --prefix velaro-frontend run build`) và đảm bảo kết thúc với exit code `0`, không lỗi biên dịch.
