-- ============================================================================
-- V8: Support Ticket Customer Soft-Delete & Extend Expired Vouchers
-- Compatible with PostgreSQL 17 and H2 MODE=PostgreSQL (ddl-auto=validate)
-- ============================================================================

ALTER TABLE "SupportTicket"
    ADD COLUMN IF NOT EXISTS "customerDeletedAt" TIMESTAMP(6);

CREATE INDEX IF NOT EXISTS "ix_SupportTicket_account_customerDeletedAt"
    ON "SupportTicket" ("accountId", "customerDeletedAt");

UPDATE "Voucher"
SET "endDate" = TIMESTAMP '2027-12-31 23:59:59',
    "status" = 'active'
WHERE (
        LOWER(COALESCE("status", '')) = 'expired'
        OR ("endDate" IS NOT NULL AND "endDate" < CURRENT_TIMESTAMP AND LOWER(COALESCE("status", '')) <> 'inactive')
      )
  AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit");
