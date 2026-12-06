# Tasks: Chuyển đổi sang Flyway Database Migration (`012`)

**Input**: `spec.md`, `plan.md` | **Scope**: `velaro-backend/velaro-backend/`, `docker-compose.yml`, `.env.docker.example`

---

## Phase 1: Dependencies & Flyway Configuration (`US-01`, `US-02`)

- [x] [T001] [US1] [US2] Cập nhật `velaro-backend/velaro-backend/pom.xml` thêm `org.flywaydb:flyway-core` và `org.flywaydb:flyway-database-postgresql`.
- [x] [T002] [US1] [US2] Cập nhật `velaro-backend/velaro-backend/src/main/resources/application.properties` chuyển `spring.jpa.hibernate.ddl-auto=${JPA_DDL_AUTO:validate}` và cấu hình Flyway (`baseline-on-migrate=true`, `baseline-version=1`, `validate-on-migrate=true`, `FLYWAY_DB_URL` fallback `DB_URL`).
- [x] [T003] [US4] Cập nhật `velaro-backend/velaro-backend/src/test/resources/application-test.properties` bật `spring.flyway.enabled=true` và `spring.jpa.hibernate.ddl-auto=validate` cho H2 `MODE=PostgreSQL`.
- [x] [T004] [US2] Cập nhật `docker-compose.yml` và `.env.docker.example` bổ sung `JPA_DDL_AUTO`, `FLYWAY_ENABLED`, `FLYWAY_DB_URL`, `FLYWAY_DB_USERNAME`, `FLYWAY_DB_PASSWORD`.

---

## Phase 2: Author Baseline & Versioned SQL Migrations (`US-01`, `US-03`)

- [x] [T005] [US1] Đọc toàn bộ 26 JPA Entity trong `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/entity/` để chốt chính xác tên bảng, tên cột, kiểu dữ liệu, precision/scale, nullable, unique và khóa ngoại.
- [x] [T006] [US1] Tạo `velaro-backend/velaro-backend/src/main/resources/db/migration/V1__baseline_schema.sql` định nghĩa đầy đủ 26 bảng và ràng buộc tương thích cả PostgreSQL 16 lẫn H2 PostgreSQL mode.
- [x] [T007] [US3] Tạo `velaro-backend/velaro-backend/src/main/resources/db/migration/V2__cart_and_order_item_combo_columns.sql` chuyển 4 thay đổi schema từ `DataMigrationConfig.java` sang dạng idempotent (`DROP NOT NULL` + `ADD COLUMN IF NOT EXISTS`).
- [x] [T008] [US3] Xóa `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/DataMigrationConfig.java` sau khi đã chuyển toàn bộ sang Flyway `V2`.

---

## Phase 3: Flyway Verification Tests (`US-04`)

- [x] [T009] [US4] Tạo `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/config/FlywayMigrationTest.java` kiểm chứng `flyway_schema_history` ghi nhận version `1` và `2` thành công (`success = true`) trên profile `test`.
- [x] [T010] [US1] [US4] Chạy `.\mvnw.cmd -B test` trong `velaro-backend/velaro-backend` xác nhận Flyway `V1` → `V2` + Hibernate `ddl-auto=validate` và toàn bộ unit/context tests pass 100% (`BUILD SUCCESS`, `Tests run: 22`).

---

## Phase 4: Multi-Environment Verification & Completion (`US-01`–`US-04`)

- [x] [T011] [US1] [US2] Kiểm tra `docker compose --env-file .env.docker.example config --quiet` (cả mặc định, `--profile local-db`, `--profile monitoring`).
- [x] [T012] [US2] [US3] Rebuild và khởi chạy `docker compose up -d --build` (nối Supabase DB hiện có) xác nhận Flyway baseline `V1` an toàn, áp dụng `V2` idempotent, `ddl-auto=validate` pass không mất dữ liệu (`CATEGORIES_HTTP=200`, `PRODUCTS_HTTP=200`) và `velaro-backend` đạt `healthy`.
- [x] [T013] [US1] Kiểm chứng khởi tạo mới trên PostgreSQL 16 trống xác nhận Flyway áp dụng sạch `V1` + `V2`, tạo đủ 26 bảng và `flyway_schema_history` (`success = t`).
- [x] [T014] [US1]–[US4] Đánh dấu `[x]` toàn bộ `specs/012-flyway-migration/tasks.md` và báo cáo kết quả cho người dùng.
