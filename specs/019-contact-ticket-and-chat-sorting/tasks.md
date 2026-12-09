# Tasks: Contact Form to Support Ticket & Active Chat Bump Sorting

## Phase 1: Database Migration (Flyway V5)
- [x] [T001] [US1/US2] Create `velaro-backend/velaro-backend/src/main/resources/db/migration/V5__support_ticket_contact_and_last_message.sql` (nullable `"accountId"`, `"guestName"`, `"guestEmail"`, `"source"`, `"lastMessageAt"`, backfill, index)

## Phase 2: Backend Entities, Repository, Service & Security
- [x] [T002] [US1/US2] Update `SupportTicket.java`, `SupportTicketRepository.java`, and `SupportTicketResponse.java` with guest/contact fields and `lastMessageAt DESC` sorting queries
- [x] [T003] [US1/US2] Update `SupportTicketService.java` (`createFromContact`, `lastMessageAt` updates on create/reply/customerReply, `SUPPORT_REPLY` email enqueue for guest/contact-form tickets, null-safe `account` handling)
- [x] [T004] [US1] Update `ContactController.java` (create ticket via `SupportTicketService` + admin email) and add `"/api/public/contact"` to `PUBLIC_PATHS` in `JwtFilter.java`

## Phase 3: Frontend Contact Form & Support Ticket Lists
- [x] [T005] [US1] Add `PUBLIC_CONTACT` to `apiEndpoints.js` and update `ContactSection.jsx` to use `api.js` + pre-fill logged-in user info
- [x] [T006] [US1/US2] Update `velaro-frontend/src/pages/staff/Dashboard.jsx` to show `lastMessageAt`, contact/guest badges, and call `loadTickets()` immediately after `sendReply()`
- [x] [T007] [US2] Update `velaro-frontend/src/pages/customer/MySupportTickets.jsx` to show `lastMessageAt` and call `loadTickets()` immediately after `sendReply()`

## Phase 4: Tests & Build Verification
- [x] [T008] [VERIFY] Update `FlywayMigrationTest.java` (V1–V5) and add `SupportTicketServiceTest.java` (contact-to-ticket, guest email reply, `lastMessageAt` bump sorting)
- [x] [T009] [VERIFY] Run `mvnw.cmd test`, `mvnw.cmd test-compile`, `npm --prefix velaro-frontend test`, `npm --prefix velaro-frontend run build`, and mark all tasks `[x]`
