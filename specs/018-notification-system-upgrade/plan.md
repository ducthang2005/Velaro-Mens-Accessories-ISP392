# Implementation Plan: Velaro Notification System Upgrade

**Feature**: `018-notification-system-upgrade`  
**Spec**: [spec.md](./spec.md)

## Architecture Summary
Modular Monolith upgrade inside `com.velaro.velaro_backend.notification.*` combining:
1. **Transactional Outbox + Atomic In-App Insert**: Business services publish `NotificationRequestedEvent` inside their `@Transactional` boundary. `NotificationEventListener` (`@EventListener`) inserts into `"Notification"` and `"NotificationDelivery"` via PostgreSQL/H2-compatible `ON CONFLICT DO NOTHING` native inserts, honoring `NotificationPreference` (unless `isMandatory=true`).
2. **Out-of-Transaction Email Worker**: `EmailDeliveryWorker` claims up to 8 rows using `FOR UPDATE SKIP LOCKED` in a short transaction, sends via Brevo REST API v3 (`RestClient`, 5s/10s timeouts) outside any DB transaction, and updates `SENT`/`FAILED`/`DEAD` with exponential backoff in a second short transaction.
3. **After-Commit Real-Time SSE**: `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` triggers `RealtimeEventPublisher` (`Local` when `app.redis.enabled=false`, `Redis Pub/Sub` when `true`) -> `SseEmitterRegistry` (max 3 connections/account, 25s heartbeat) authenticated via 45s single-use `StreamTicketStore`.
4. **OSIV Disabled**: `spring.jpa.open-in-view=false` and `hikari.maximum-pool-size=8` protect Supabase's 10-connection pool.
5. **Campaign Fanout**: `CampaignFanoutWorker` processes `"NotificationCampaign"` rows via keyset pagination (200 accounts/batch).

## Key Codebase Alignments
- Root package: `com.velaro.velaro_backend.*`
- SQL types: `TIMESTAMP(6)` + `LocalDateTime`, `TEXT` JSON strings (validated on H2 + Postgres 16), `INTEGER` FKs.
- Endpoints: Keep `PUT /api/notifications/{id}/read` (also accept `PATCH`) and `PUT /api/notifications/read-all`.
- Properties: `application.properties` (`brevo.*` preserved) & `docker/nginx/default.conf` (`http://backend:8080`).
- `actionUrl`: Exact frontend `ROUTES` paths (`/customer/orders/{orderCode}`, `/customer/vouchers`, `/customer/support`, `/staff/orders`, `/staff/support`, `/manager/orders`).
- `SecurityConfig`: Permit `GET /api/notifications/stream` before `/api/notifications/**`; allow `ADMIN` & `MANAGER` on `/api/admin/notification-campaigns/**` before `/api/admin/**`.

## Verification Plan
- `mvnw.cmd test` (H2 + Flyway V1–V4 + unit/integration tests for dispatch idempotency, delivery worker backoff/dead-letter, stream ticket store).
- `mvnw.cmd test-compile`
- `npm --prefix velaro-frontend test` & `npm --prefix velaro-frontend run build`
