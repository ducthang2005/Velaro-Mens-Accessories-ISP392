# Feature Specification: Velaro Notification System Upgrade (Phases 1–3)

**Feature Branch**: `018-notification-system-upgrade`  
**Created**: 2026-12-09  
**Status**: Approved for Implementation  

## Overview
Upgrade Velaro Men's Accessories monolith notification system across three cohesive phases while preserving backward compatibility and adhering to project constraints (Spring Boot 3.3.5 / Java 17, PostgreSQL / Supabase 10-connection Hikari limit, Flyway `ddl-auto=validate`, Brevo REST API v3 over HTTPS, optional Redis 7, React 19 + Tailwind CSS v4).

## User Stories

### US1 — Reliable Decoupled Order, Payment, Return & Support Notifications (Phase 1)
- **As a** Customer, **I want** order confirmations, payment results (VNPAY, SePay VietQR, COD), shipping/delivery updates, return refunds, birthday vouchers, and support ticket replies to be recorded reliably and emailed without slowing down or failing checkout, **so that** I never miss critical transactional updates.
- **Acceptance Criteria**:
  1. Creating orders, processing VNPAY/SePay/GHN webhooks, processing refunds, and replying to support tickets enqueue In-App notifications and Email deliveries atomically in the same database transaction using idempotent `ON CONFLICT DO NOTHING` deduplication.
  2. Email sending via Brevo REST API v3 executes asynchronously outside DB transactions via a Transactional Outbox worker (`FOR UPDATE SKIP LOCKED`) with exponential backoff retries (`30s → 2m → 10m → 30m`), stuck-job recovery (>5 min), and dead-letter classification for non-retryable `4xx` errors.
  3. Transactional emails (`OTP`, `ORDER_CONFIRMATION`, `DELIVERY_SUCCESS`, `REFUND_SUCCESS`) always prioritize ahead of promotional emails (`PROMO%`).
  4. OTP emails execute asynchronously in memory (`@Async`) without storing plaintext OTPs in `"Notification"` or `"NotificationDelivery"`.
  5. Clicking a notification navigates directly using `actionUrl` (with fallback regex only for legacy rows).

### US2 — Real-Time SSE Notifications, Instant VietQR Confirmation & Staff Order Alerts (Phase 2)
- **As a** Customer or Staff/Manager, **I want** instant real-time notification delivery, instant VietQR payment confirmation on the bank transfer screen, and live new-order alerts for Staff/Manager without 30s polling or exhausting Supabase's 10-connection pool, **so that** updates feel instantaneous and infrastructure remains stable.
- **Acceptance Criteria**:
  1. `spring.jpa.open-in-view=false` and `hikari.maximum-pool-size=8` are enforced; SSE endpoints hold zero database transactions or JDBC connections while streaming.
  2. Frontend acquires a short-lived (45s), single-use stream ticket via `POST /api/notifications/stream-ticket` (Bearer JWT) and connects via `GET /api/notifications/stream?ticket=...` (fail-closed `401` on invalid/expired/reused ticket), avoiding JWT leakage in URLs/Nginx logs.
  3. Server enforces max 3 concurrent SSE connections per `accountId`, sends `: ping\n\n` heartbeats every 25s, and supports both `REDIS_ENABLED=false` (in-memory) and `REDIS_ENABLED=true` (Redis ticket store + Redis Pub/Sub).
  4. Nginx proxies `/api/notifications/stream` with `proxy_buffering off` and `proxy_read_timeout 3600s`.
  5. Frontend automatically catches up `unreadCount` on SSE `onopen` and falls back to 60s polling if SSE fails 3+ consecutive times.

### US3 — Notification Preferences & Broadcast Campaigns (Phase 3)
- **As a** Customer, **I want** to configure per-category In-App and Email preferences in my profile (while always receiving mandatory transactional/OTP updates).
- **As a** Manager or Admin, **I want** to create, schedule, monitor, and cancel broadcast promotional campaigns targeting roles using resumable keyset pagination (batch size 200).
- **Acceptance Criteria**:
  1. `GET/PUT /api/notifications/preferences` returns and updates all `NotificationCategory` settings; `isMandatory = true` notifications bypass opt-outs.
  2. `POST/GET /api/admin/notification-campaigns` and `PUT /api/admin/notification-campaigns/{id}/cancel` are restricted to `ADMIN` and `MANAGER`.
  3. `CampaignFanoutWorker` processes targets in idempotent batches of 200 accounts (`accountId > lastProcessedAccountId`), respecting `PROMOTION` opt-outs and resuming safely after restarts.

## Functional Requirements
- **FR-01**: Backward-compatible Flyway migrations `V3` and `V4` using quoted camelCase identifiers, `TIMESTAMP(6)`, `INTEGER` FKs to `"Account"("accountId")`, compatible with both PostgreSQL 16 and H2 (`MODE=PostgreSQL`) under `ddl-auto=validate`.
- **FR-02**: Keep `PUT /api/notifications/{id}/read` (and also accept `PATCH`) and `PUT /api/notifications/read-all`; add category filtering, single delete, and read-all delete with strict ownership checks.
- **FR-03**: All user-supplied strings in Brevo HTML templates must be HTML-escaped (`HtmlUtils.htmlEscape`).
- **FR-04**: All code placed under `com.velaro.velaro_backend` and configuration kept in `application.properties` using existing `brevo.*` keys.

## Success Criteria
- **SC-01**: `mvnw.cmd test` (including `FlywayMigrationTest` for V1–V4 under `ddl-auto=validate`) passes 100%.
- **SC-02**: `mvnw.cmd test-compile` and `npm --prefix velaro-frontend run build` succeed with exit code 0.
- **SC-03**: Duplicate webhook/event `dedupKey` inserts produce zero exceptions/rollbacks and zero duplicate notifications or email deliveries.
