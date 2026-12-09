# Tasks: Velaro Notification System Upgrade (Phases 1–3)

## Phase 1: Schema, Outbox, Brevo Client & Call-Site Migration
- [x] [T001] [P1] Write Flyway `V3__upgrade_notification_outbox.sql` (backward-compatible `"Notification"` columns/indexes + `"NotificationDelivery"` table)
- [x] [T002] [P1] Write Flyway `V4__notification_preferences_and_campaigns.sql` (`"NotificationCampaign"`, `"campaignId"` FK, `"NotificationPreference"`)
- [x] [T003] [P1] Configure `AsyncConfig`, `BrevoRestClientConfig`, `application.properties` (`open-in-view=false`, `maximum-pool-size=8`, worker & SSE properties), and `application-test.properties`
- [x] [T004] [P1] Create `notification/enums/*` and update `NotificationType.java`
- [x] [T005] [P1] Update `Notification.java` entity and create `NotificationDelivery.java`, `NotificationPreference.java`, `NotificationCampaign.java`
- [x] [T006] [P1] Update `NotificationRepository.java`, `AccountRepository.java`, and create `NotificationDeliveryRepository.java`, `NotificationPreferenceRepository.java`, `NotificationCampaignRepository.java`
- [x] [T007] [P1] Implement `BrevoEmailClient`, `NotificationEmailTemplateRenderer` (HTML-escaped), and update `EmailService.java` (async in-memory OTP + Brevo delegation)
- [x] [T008] [P1] Implement `NotificationRequestedEvent`, `RealtimePushAfterCommitEvent`, `NotificationDispatchService`, `NotificationEventListener`, `EmailDeliveryBatchService`, and `EmailDeliveryWorker`
- [x] [T009] [P1] Upgrade `NotificationService`, `NotificationServiceImpl`, `NotificationResponseDTO`, and `NotificationController` (`PUT`/`PATCH`, category filter, delete)
- [x] [T010] [P1] Migrate all synchronous call sites (`OrderServiceImpl`, `SepayServiceImpl`, `ReturnService`, `SupportTicketService`, `OrderScheduler`, `DeliverySimulationScheduler`, `BirthdayVoucherScheduler`, `AiRecommendationController`, `ContactController`)

## Phase 2: Real-Time SSE, Redis Optional, Security & Nginx
- [x] [T011] [P2] Implement `StreamTicketStore` (`InMemoryStreamTicketStore` & `RedisStreamTicketStore`), `SseEmitterRegistry`, `RealtimeEventPublisher` (`LocalRealtimeEventPublisher` & `RedisRealtimeEventPublisher`)
- [x] [T012] [P2] Implement `NotificationStreamController` (`POST /stream-ticket`, `GET /stream` fail-closed 401)
- [x] [T013] [P2] Update `SecurityConfig.java` route rules and `docker/nginx/default.conf` SSE location block
- [x] [T014] [P2] Audit service/controller `@Transactional(readOnly = true)` safety for `spring.jpa.open-in-view=false`

## Phase 3: Notification Preferences & Broadcast Campaigns
- [x] [T015] [P3] Implement `NotificationPreferenceService`, `NotificationPreferenceController`, `NotificationCampaignService`, `AdminCampaignController`, and `CampaignFanoutWorker`

## Frontend (React 19 — Phases 1–3)
- [x] [T016] [FE] Update `apiEndpoints.js`, `routes.js`, and `notificationService.js`
- [x] [T017] [FE] Create `NotificationContext.jsx` (SSE ticket flow, event listeners, fallback polling, logout cleanup) and wire in `main.jsx`
- [x] [T018] [FE] Upgrade `NotificationBell.jsx` (`actionUrl` navigation, category filter, delete actions, SSE status) and mount in `Navbar.jsx`
- [x] [T019] [FE] Update `BankTransferPage.jsx` for instant `payment_confirmed` SSE updates
- [x] [T020] [FE] Create `NotificationPreferencesPanel.jsx` and add Notifications tab to `Profile.jsx`
- [x] [T021] [FE] Create `NotificationCampaignPage.jsx` and wire route + tab in `AppRoutes.jsx` and `manager/Dashboard.jsx`

## Verification
- [x] [T022] [TEST] Update `FlywayMigrationTest.java` (V1–V4) and add unit/integration tests (`NotificationDispatchServiceTest`, `EmailDeliveryWorkerTest`, `StreamTicketStoreTest`)
- [x] [T023] [VERIFY] Run `mvnw.cmd test`, `mvnw.cmd test-compile`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`, and mark all tasks `[x]`
