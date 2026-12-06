# Feature Specification: Chuyển đổi sang Flyway Database Migration (`ddl-auto=validate` & Baseline an toàn cho Supabase)

**Feature Branch**: `012-flyway-migration`
**Created**: 2026-12-05
**Status**: Draft (Review Gate)
**Target Scope**: `velaro-backend/velaro-backend/`, `docker-compose.yml`, `.env.docker.example`

---

## Bối cảnh & Hiện trạng

Hệ thống Backend Velaro hiện tại đang quản lý schema cơ sở dữ liệu theo cách tự động của Hibernate và script ad-hoc:

1. **`application.properties` đang dùng `spring.jpa.hibernate.ddl-auto=update`**:
   - Hibernate tự sửa đổi schema lúc runtime với `PhysicalNamingStrategyStandardImpl` và `hibernate.globally_quoted_identifiers=true` (26 bảng và toàn bộ cột dùng định danh giữ nguyên chữ hoa/thường trong dấu ngoặc kép như `"Account"`, `"accountId"`, `"CartItem"`...).
   - Không có lịch sử phiên bản hóa thay đổi schema trong Git, khó kiểm soát khi có nhiều môi trường (Local DB, CI Test, Supabase Production) và không hỗ trợ rollback/review SQL trước khi chạy.
2. **`DataMigrationConfig.java` chạy `ALTER TABLE` thủ công mỗi lần khởi động**:
   - Đang thực thi 4 câu lệnh `ALTER TABLE` trong `CommandLineRunner` (`CartItem.variantId`, `OrderItem.variantId` nullable và thêm cột `comboVariantIds`), sinh log `WARN: Migration failed or already applied` ở mọi lần restart.
3. **Database Production đang chạy trên Supabase PostgreSQL (cổng `5432`) với dữ liệu thật**:
   - Khi đưa **Flyway** vào hệ thống, bắt buộc phải cấu hình `baseline-on-migrate=true` với `baseline-version=1` để tuyệt đối không drop bảng hay chạy đè `V1` lên dữ liệu đang có trên Supabase, đồng thời hỗ trợ khởi tạo mới sạch sẽ trên PostgreSQL 16 trống (`--profile local-db`) và H2 test (`mvn test`).

---

## User Stories

### US-01: Khởi tạo Schema chuẩn từ đầu bằng Flyway cho DB mới & Local-DB
Là Developer/CI, tôi muốn khi khởi chạy ứng dụng với một PostgreSQL 16 trống (`docker compose --profile local-db up`), Flyway tự động thực thi `V1__baseline_schema.sql` (đầy đủ 26 bảng, khóa chính, khóa ngoại, unique constraint) và `V2__cart_and_order_item_combo_columns.sql`, sau đó Hibernate `ddl-auto=validate` pass 100% mà không cần `ddl-auto=update`.

**Acceptance Scenarios**:
1. **Given** một database PostgreSQL 16 (hoặc H2 `MODE=PostgreSQL`) chưa có bảng nào, **When** ứng dụng Spring Boot khởi động với Flyway bật, **Then** Flyway chạy tuần tự `V1` → `V2`, tạo đủ 26 bảng nghiệp vụ và bảng `flyway_schema_history`.
2. **Given** `spring.jpa.hibernate.ddl-auto=validate`, **When** Hibernate kiểm tra đối chiếu 26 JPA Entity với schema do Flyway tạo ra, **Then** khởi động thành công không có `SchemaManagementException`.

### US-02: Nâng cấp an toàn trên Supabase DB đang chạy không mất dữ liệu
Là Chủ dự án vận hành Supabase production, tôi muốn Flyway sử dụng `baseline-on-migrate=true` (`baseline-version=1`) và hỗ trợ biến `FLYWAY_DB_URL` riêng (mặc định dùng `DB_URL` cổng `5432`) để đánh dấu DB Supabase hiện tại là `V1` mà không chạy đè `V1`, chỉ chạy các migration `V2+` dạng idempotent và giữ nguyên 100% dữ liệu thật.

**Acceptance Scenarios**:
1. **Given** Supabase DB đã có sẵn các bảng và dữ liệu từ trước nhưng chưa có bảng `flyway_schema_history`, **When** backend kết nối vào Supabase với `baseline-on-migrate=true`, **Then** Flyway tạo `flyway_schema_history`, ghi nhận baseline version `1`, bỏ qua thực thi `V1`, chạy `V2` idempotent, và bảo toàn toàn bộ dữ liệu cũ.
2. **Given** người dùng dùng Supabase Transaction Pooler (`:6543`) cho app runtime, **When** khai báo `FLYWAY_DB_URL` trỏ về Direct/Session port `:5432`, **Then** Flyway thực thi migration qua `FLYWAY_DB_URL` còn ứng dụng vẫn dùng `DB_URL`.

### US-03: Thay thế hoàn toàn `DataMigrationConfig.java` bằng Migration có version
Là Backend Developer, tôi muốn chuyển toàn bộ 4 thay đổi schema trong `DataMigrationConfig.java` vào `V2__cart_and_order_item_combo_columns.sql` (idempotent) và xóa `DataMigrationConfig.java` để chấm dứt log cảnh báo `ALTER TABLE` lặp đi lặp lại mỗi lần khởi động.

**Acceptance Scenarios**:
1. **Given** `V2__cart_and_order_item_combo_columns.sql` chứa các câu lệnh `ALTER TABLE` idempotent, **When** chạy trên DB mới hoặc DB Supabase đã có sẵn cột `comboVariantIds`, **Then** Flyway hoàn tất `V2` thành công và ghi nhận version `2` trong `flyway_schema_history`.
2. **Given** `DataMigrationConfig.java` đã được gỡ bỏ, **When** khởi động ứng dụng, **Then** log startup sạch sẽ không còn xuất hiện `Running DB migrations for CartItem.variantId...` hay cảnh báo `bad SQL grammar`.

### US-04: Xác minh Flyway & Schema Validation tự động trong Test & CI
Là Developer, tôi muốn bộ test (`mvn test`) chạy trực tiếp Flyway `V1` + `V2` kết hợp Hibernate `ddl-auto=validate` và có test kiểm tra `flyway_schema_history` để ngăn chặn mọi thay đổi JPA Entity bị lệch so với SQL migration trước khi push code.

**Acceptance Scenarios**:
1. **Given** `application-test.properties` cấu hình `spring.flyway.enabled=true` và `spring.jpa.hibernate.ddl-auto=validate`, **When** chạy `mvn test`, **Then** `VelaroBackendApplicationTests` và `FlywayMigrationTest` pass 100% trên H2 `MODE=PostgreSQL`.
2. **Given** trong tương lai developer sửa/thêm cột ở Entity mà quên tạo migration `V3`, **When** chạy `mvn test` trên local hoặc GitHub Actions CI, **Then** `ddl-auto=validate` lập tức báo lỗi và chặn commit/PR đó.

---

## Functional Requirements

- **FR-01**: Thêm `org.flywaydb:flyway-core` và `org.flywaydb:flyway-database-postgresql` vào `velaro-backend/velaro-backend/pom.xml`.
- **FR-02**: Tạo `velaro-backend/velaro-backend/src/main/resources/db/migration/V1__baseline_schema.sql` chứa DDL chuẩn cho toàn bộ 26 bảng tương ứng 26 JPA Entity (`Account`, `Brand`, `Category`, `Product`, `ProductVariant`, `ProductImage`, `Inventory`, `Combo`, `ComboItem`, `ComboImage`, `Cart`, `CartItem`, `PaymentMethod`, `Voucher`, `UserVoucher`, `Order`, `OrderItem`, `Payment`, `Shipment`, `Review`, `ReturnRequest`, `ReturnItem`, `Notification`, `SecurityLog`, `SupportTicket`, `SupportTicketMessage`), giữ nguyên định danh double-quoted, kiểu dữ liệu, precision/scale, `IDENTITY`, unique constraints và foreign keys.
- **FR-03**: Tạo `velaro-backend/velaro-backend/src/main/resources/db/migration/V2__cart_and_order_item_combo_columns.sql` chuyển 4 thay đổi schema từ `DataMigrationConfig.java` sang dạng idempotent (`DROP NOT NULL` cho `CartItem.variantId`, `OrderItem.variantId` và `ADD COLUMN IF NOT EXISTS "comboVariantIds" VARCHAR(255)`).
- **FR-04**: Xóa `velaro-backend/velaro-backend/src/main/java/com/velaro/velaro_backend/config/DataMigrationConfig.java`.
- **FR-05**: Cập nhật `velaro-backend/velaro-backend/src/main/resources/application.properties`:
  - Đổi `spring.jpa.hibernate.ddl-auto=${JPA_DDL_AUTO:validate}`.
  - Cấu hình `spring.flyway.enabled=${FLYWAY_ENABLED:true}`, `locations=classpath:db/migration`, `baseline-on-migrate=true`, `baseline-version=1`, `baseline-description=Velaro initial baseline`, `validate-on-migrate=true`, và `url`/`user`/`password` đọc từ `${FLYWAY_DB_URL:${DB_URL}}`, `${FLYWAY_DB_USERNAME:${DB_USERNAME}}`, `${FLYWAY_DB_PASSWORD:${DB_PASSWORD}}`.
- **FR-06**: Cập nhật `velaro-backend/velaro-backend/src/test/resources/application-test.properties` bật `spring.flyway.enabled=true` và `spring.jpa.hibernate.ddl-auto=validate` để mọi lần chạy `mvn test` kiểm tra thực tế quá trình migrate + validate.
- **FR-07**: Cập nhật `docker-compose.yml` và `.env.docker.example` bổ sung biến `JPA_DDL_AUTO`, `FLYWAY_ENABLED`, `FLYWAY_DB_URL` (mặc định map về `DB_URL`).
- **FR-08**: Tạo `velaro-backend/velaro-backend/src/test/java/com/velaro/velaro_backend/config/FlywayMigrationTest.java` kiểm chứng `flyway_schema_history` chứa version `1` và `2` với trạng thái thành công (`success = true`).

---

## Success Criteria

- **SC-01**: `.\mvnw.cmd -B test` trong `velaro-backend/velaro-backend` pass 100% (`BUILD SUCCESS`, 0 failures/errors), chạy thành công cả Flyway `V1` + `V2` và Hibernate `ddl-auto=validate`.
- **SC-02**: Chạy kiểm thử trên Docker Compose với Supabase DB hiện có (`docker compose up -d --build`) thành công, container `velaro-backend` đạt `healthy`, dữ liệu cũ nguyên vẹn, và log không còn lỗi `DataMigrationConfig`.
- **SC-03**: `docker compose --env-file .env.docker.example config --quiet` (cả mặc định, `--profile local-db`, `--profile monitoring`) trả về exit code `0`.
- **SC-04**: Không có sự thay đổi nào phá vỡ các API nghiệp vụ, Redis cache hoặc hệ thống Prometheus/Grafana hiện có.
