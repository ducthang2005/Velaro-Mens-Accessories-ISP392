-- Idempotent migration replacing legacy DataMigrationConfig.java
ALTER TABLE "CartItem" ALTER COLUMN "variantId" DROP NOT NULL;
ALTER TABLE "OrderItem" ALTER COLUMN "variantId" DROP NOT NULL;

ALTER TABLE "CartItem" ADD COLUMN IF NOT EXISTS "comboVariantIds" VARCHAR(255);
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "comboVariantIds" VARCHAR(255);
