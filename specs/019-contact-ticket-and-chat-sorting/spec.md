# Feature Specification: Contact Form to Support Ticket & Active Chat Bump Sorting

**Feature Branch**: `019-contact-ticket-and-chat-sorting`  
**Created**: 2026-12-09  
**Status**: Pending Review Gate  

## Overview
Upgrade Velaro's Contact Form (`POST /api/public/contact`) and Support Ticket thread ordering so that:
1. Customer inquiries submitted via the Contact Form not only notify Admin by email, but also create a trackable `SupportTicket` for `STAFF`/`MANAGER`/`ADMIN` to handle inside the Support dashboard (with automatic email reply delivery for guest or contact-form inquiries).
2. Active Support Tickets automatically bubble to the top of both Staff and Customer ticket lists whenever a new message is sent (`lastMessageAt DESC, createdAt DESC`), preventing older open conversations from staying buried at the bottom.

## User Stories

### US1 — Contact Form Creates a Trackable Support Ticket (Email + Ticket)
- **As a** Customer or Guest submitting the "Gửi liên hệ" form on the homepage, **I want** my inquiry to become an actionable support ticket alongside the admin email notification, **so that** Velaro staff can track and reply to my request systematically.
- **As a** Staff member, **I want** to see inquiries from the Contact Form directly in the Support Ticket queue (with a clear badge distinguishing authenticated customers vs guests), **so that** I can respond from one unified workspace and have my reply emailed automatically to the customer/guest.
- **Acceptance Criteria**:
  1. `POST /api/public/contact` continues enqueueing the `CONTACT_FORM` email to admin via the Transactional Outbox AND atomically creates a `SupportTicket` (`source = 'CONTACT_FORM'`, `status = 'OPEN'`, initial `SupportTicketMessage` with `senderType = 'CUSTOMER'`), notifying `STAFF`, `MANAGER`, `ADMIN` via In-App + SSE (`actionUrl = "/staff/support?ticketId={id}"`).
  2. If the requester is authenticated via JWT (or the submitted email matches an existing `Account`), the ticket links `account` to that `Account`, making it visible in `/customer/support` as well.
  3. If the requester is an unauthenticated guest (no matching `Account`), `accountId` is `NULL` and `guestName` + `guestEmail` are persisted on `"SupportTicket"`.
  4. When Staff replies to a guest ticket or `CONTACT_FORM` ticket via `POST /api/support/tickets/{id}/reply`, the backend enqueues a `SUPPORT_REPLY` email via `NotificationDispatchService` (Brevo Outbox) to `guestEmail` (or `account.email`), and creates an In-App notification when `account` is present.
  5. `ContactSection.jsx` uses the centralized Axios `api` client (`API_ENDPOINTS.PUBLIC_CONTACT`), pre-fills name/email when logged in, and `JwtFilter` treats `/api/public/contact` as a public path so expired client tokens never block guest submissions.

### US2 — Active Support Tickets Bump to the Top on New Messages
- **As a** Staff member or Customer, **I want** any open/in-progress ticket that receives a new reply to jump immediately to the top of the ticket list, **so that** active conversations from 1–2 months ago are never buried beneath newer inactive tickets.
- **Acceptance Criteria**:
  1. `"SupportTicket"` persists `lastMessageAt` (`TIMESTAMP(6)`), backfilled in Flyway `V5` using `COALESCE(MAX(SupportTicketMessage.createdAt), repliedAt, createdAt)`.
  2. `lastMessageAt` is updated to `LocalDateTime.now()` on `createTicket`, `createFromContact`, `replyTicket`, and `customerReply`.
  3. Both `/api/support/tickets` and `/api/support/tickets/my` return tickets ordered by `lastMessageAt DESC, createdAt DESC`.
  4. After sending a message in `staff/Dashboard.jsx` or `MySupportTickets.jsx`, the ticket list refreshes immediately and displays `lastMessageAt` (falling back to `createdAt`).

## Functional Requirements
- **FR-01**: Flyway migration `V5__support_ticket_contact_and_last_message.sql` must use quoted camelCase identifiers, `TIMESTAMP(6)`, and separate `ALTER TABLE` statements compatible with both PostgreSQL 16 and H2 (`MODE=PostgreSQL`) under `ddl-auto=validate`.
- **FR-02**: Maintain strict DTO boundaries (`SupportTicketResponse` exposes `source`, `guestTicket`, `lastMessageAt`, `lastMessagePreview`; never expose JPA entities).
- **FR-03**: Preserve existing ticket creation rate-limiting (`MAX_TICKETS_PER_WINDOW = 3` per 48h) for authenticated `/api/support/tickets`, while guarding `/api/public/contact` cleanly without breaking guest submissions.

## Success Criteria
- **SC-01**: `FlywayMigrationTest` passes V1–V5 under `ddl-auto=validate` on H2 `MODE=PostgreSQL`.
- **SC-02**: `mvnw.cmd test` and `mvnw.cmd test-compile` pass with exit code 0, including tests verifying contact-to-ticket creation (guest & registered user), guest email reply enqueueing, and `lastMessageAt` bump ordering.
- **SC-03**: `npm --prefix velaro-frontend test` and `npm --prefix velaro-frontend run build` pass with exit code 0.
