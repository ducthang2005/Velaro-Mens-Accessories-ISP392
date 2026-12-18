-- ============================================================================
-- V7: Platform System Settings (Payment Gateways, Maintenance Mode, AI Toggle)
-- Compatible with PostgreSQL 16 and H2 MODE=PostgreSQL (ddl-auto=validate)
-- ============================================================================

CREATE TABLE IF NOT EXISTS "SystemSetting" (
    "settingKey"   VARCHAR(100) PRIMARY KEY,
    "settingValue" TEXT         NOT NULL,
    "updatedBy"    VARCHAR(255),
    "updatedAt"    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
