# Technical Implementation Plan: Contact Form to Support Ticket & Active Chat Bump Sorting

**Feature**: `019-contact-ticket-and-chat-sorting`  
**Spec**: [spec.md](./spec.md)

## 1. Database Migration (Flyway `V5__support_ticket_contact_and_last_message.sql`)
- Drop `NOT NULL` constraint on `"SupportTicket"."accountId"` so guest contact submissions can create tickets without an `Account`:
  - `ALTER TABLE "SupportTicket" ALTER COLUMN "accountId" DROP NOT NULL;`
- Add new columns (one `ALTER TABLE` statement per column for H2 + PostgreSQL compatibility):
  - `"guestName" VARCHAR(255)`
  - `"guestEmail" VARCHAR(255)`
  - `"source" VARCHAR(30) NOT NULL DEFAULT 'TICKET'`
  - `"lastMessageAt" TIMESTAMP(6)`
- Backfill `"lastMessageAt"` for existing tickets:
  - `UPDATE "SupportTicket" SET "lastMessageAt" = COALESCE((SELECT MAX(m."createdAt") FROM "SupportTicketMessage" m WHERE m."ticketId" = "SupportTicket"."ticketId"), "repliedAt", "createdAt");`
- Add index for fast sorting:
  - `CREATE INDEX IF NOT EXISTS "ix_SupportTicket_lastMessageAt" ON "SupportTicket" ("lastMessageAt" DESC);`

## 2. Backend Architecture (Spring Boot 3.3.5 / Java 17)
- **Entity (`SupportTicket.java`)**:
  - Change `@JoinColumn(name = "accountId", nullable = true)` so `account` is optional.
  - Add `guestName`, `guestEmail`, `source` (default `"TICKET"`), `lastMessageAt` (`LocalDateTime`).
- **Repository (`SupportTicketRepository.java`)**:
  - Add `findAllByOrderByLastMessageAtDescCreatedAtDesc()`.
  - Add `findByAccountAccountIdOrderByLastMessageAtDescCreatedAtDesc(int accountId)`.
- **DTO (`SupportTicketResponse.java`)**:
  - Add `source`, `guestTicket` (`boolean`), `lastMessageAt`, `lastMessagePreview`.
- **Service (`SupportTicketService.java`)**:
  - Add `@Transactional public SupportTicketResponse createFromContact(ContactRequest request, String authenticatedEmail)`:
    - Resolves `Account` from `authenticatedEmail` (if present) or `accountRepository.findByEmail(request.getEmail().trim())`.
    - Creates `SupportTicket` (`source = "CONTACT_FORM"`, `title = request.getSubject()`, `content = request.getMessage()`, `status = "OPEN"`, `createdAt = now`, `lastMessageAt = now`, `account` or `guestName`/`guestEmail`) + initial `SupportTicketMessage` (`senderType = "CUSTOMER"`).
    - Notifies active `STAFF`, `MANAGER`, `ADMIN` via `NotificationDispatchService` (`actionUrl = "/staff/support?ticketId=" + ticket.getTicketId()`).
  - Update `createTicket`, `replyTicket`, `customerReply` to set `ticket.setLastMessageAt(now)`.
  - Update `replyTicket`: handle nullable `ticket.getAccount()` safely; if `ticket.getAccount() == null` or `"CONTACT_FORM".equals(ticket.getSource())`, enqueue `SUPPORT_REPLY` email via `NotificationDispatchService` (`sendEmail = true`, `emailTemplateCode = "SUPPORT_REPLY"`) to `guestEmail` / `account.getEmail()`.
  - Update `getAllTickets` and `getMyTickets` to sort by `lastMessageAt DESC, createdAt DESC` and populate `lastMessageAt` / `source` / `guestTicket` / `lastMessagePreview` in `toResponse`.
  - Update `getTicketDetail`: safely check ownership when `ticket.getAccount() != null` (guests have no login so only staff/manager/admin view guest-only tickets).
- **Controller & Security**:
  - `ContactController.java`: inject `SupportTicketService`, accept optional `Authentication`, call `supportTicketService.createFromContact(request, authEmail)` alongside `CONTACT_FORM` admin email enqueue, return `ticketId` in JSON response.
  - `JwtFilter.java`: add `"/api/public/contact"` to `PUBLIC_PATHS` so expired client JWTs do not fail `POST /api/public/contact` with 401.

## 3. Frontend Architecture (React 19 + Tailwind CSS v4)
- **`src/constants/apiEndpoints.js`**: add `PUBLIC_CONTACT: "/public/contact"`.
- **`src/components/home/ContactSection.jsx`**:
  - Switch raw `fetch` to centralized `api.post(API_ENDPOINTS.PUBLIC_CONTACT, formData)` (per project constitution).
  - Pre-fill `name` & `email` from `useAuth()` when logged in.
  - Show clearer confirmation message mentioning the created support ticket.
- **`src/pages/staff/Dashboard.jsx`**:
  - Display `t.lastMessageAt || t.createdAt` on ticket list items.
  - Render badges for `t.source === "CONTACT_FORM"` ("Từ form Liên hệ") and `t.guestTicket` ("Khách vãng lai · Trả lời qua Email").
  - Call `loadTickets()` immediately after `sendReply()` succeeds so the active ticket bumps to the top right away.
- **`src/pages/customer/MySupportTickets.jsx`**:
  - Display `t.lastMessageAt || t.createdAt` on ticket list items and call `loadTickets()` immediately after `sendReply()` succeeds.

## 4. Verification Plan
- Update `FlywayMigrationTest.java` to verify versions `1`–`5`.
- Add `SupportTicketServiceTest.java` covering `createFromContact` (guest + registered), `replyTicket` email enqueueing for guest/contact tickets, and `lastMessageAt` bump ordering.
- Run `mvnw.cmd test`, `mvnw.cmd test-compile`, `npm --prefix velaro-frontend test`, and `npm --prefix velaro-frontend run build`.
