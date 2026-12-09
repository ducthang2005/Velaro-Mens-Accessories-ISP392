-- ============================================================================
-- V5: Support Ticket Contact Form Integration & Last Message Bump Sorting
-- Compatible with PostgreSQL 17 and H2 MODE=PostgreSQL (ddl-auto=validate)
-- ============================================================================

ALTER TABLE "SupportTicket" ALTER COLUMN "accountId" DROP NOT NULL;

ALTER TABLE "SupportTicket" ADD COLUMN IF NOT EXISTS "guestName" VARCHAR(255);
ALTER TABLE "SupportTicket" ADD COLUMN IF NOT EXISTS "guestEmail" VARCHAR(255);
ALTER TABLE "SupportTicket" ADD COLUMN IF NOT EXISTS "source" VARCHAR(30) NOT NULL DEFAULT 'TICKET';
ALTER TABLE "SupportTicket" ADD COLUMN IF NOT EXISTS "lastMessageAt" TIMESTAMP(6);

UPDATE "SupportTicket"
SET "lastMessageAt" = COALESCE(
    (SELECT MAX(m."createdAt") FROM "SupportTicketMessage" m WHERE m."ticketId" = "SupportTicket"."ticketId"),
    "repliedAt",
    "createdAt"
)
WHERE "lastMessageAt" IS NULL;

CREATE INDEX IF NOT EXISTS "ix_SupportTicket_lastMessageAt"
    ON "SupportTicket" ("lastMessageAt" DESC);
