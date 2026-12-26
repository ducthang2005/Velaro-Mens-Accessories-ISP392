-- ============================================================================
-- V9: Assign 53 Distinct Curated Product Images (Replace 10 Shared Placeholders)
-- Compatible with PostgreSQL 17 and H2 MODE=PostgreSQL (ddl-auto=validate)
-- ============================================================================

-- 1. Remove only the 10 old shared Unsplash placeholder URLs for the 53 seeded products
--    (preserves any custom Cloudflare R2 images uploaded manually by Managers)
DELETE FROM "ProductImage"
WHERE "productId" IN (
    7, 8, 9, 10, 11, 12, 14, 28, 29, 30,
    31, 32, 33, 35, 36, 37, 38, 39, 40, 41,
    42, 43, 44, 45, 46, 47, 48, 49, 50, 52,
    53, 54, 55, 56, 57, 58, 59, 60, 61, 62,
    63, 67, 68, 69, 71, 72, 73, 74, 75, 76,
    77, 78, 79
)
AND "imageUrl" IN (
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80'
);

-- 2. Insert 1 unique HTTP-200-verified free Unsplash thumbnail per product (idempotent)
--    Ba Lo (3)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 7 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 14 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1642375352724-8b523c67b8be?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 29 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Tui xach (4)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1620786514684-ff35b5aae55e?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 8 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1525103504173-8dc1582c7430?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 9 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1603219527847-24c87f552a77?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 30 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1657603738389-951c374b740c?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 76 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Giay (7)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1611193876764-7611520c8582?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 35 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 36 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1613972798457-45fc5237ae32?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 37 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 38 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1570800493677-12a7ad3d4d86?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 67 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1668069226492-508742b03147?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 75 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 78 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Mat Kinh (7)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 46 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1556306535-38febf6782e7?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 47 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1599838082471-71ca4aa8e0c8?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 48 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 49 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1567333126229-db29200c25f1?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 50 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1759227922040-0ca4d3cbe42e?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 68 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1567473810954-507d59716c25?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 77 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Dong Ho (6)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1587925358603-c2eea5305bbc?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 31 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 32 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1622434641406-a158123450f9?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 33 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 59 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1623998021661-dc7555b2213d?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 63 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 73 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Ca Vat & Ghim (5)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1425421669292-0c3da3b8f529?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 42 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1589756823695-278bc923f962?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 60 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1762232977391-ff39c5b0ad42?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 61 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1782789086467-06ccb25a8509?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 62 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 74 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Nuoc hoa (5)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1698877779289-d546e6376001?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 54 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 55 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1718337899131-691c9fa68c03?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 56 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1720423514789-15a33e59fc81?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 57 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1594125311687-3b1b3eafa9f4?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 58 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    That Lung (5)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1752386223406-b3d94092d790?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 11 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1752386341161-de2b02ea1f50?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 40 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1705493655920-20c572928501?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 41 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1664286074176-5206ee5dc878?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 69 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 72 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Vi Da (5)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1620109176813-e91290f6c795?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 10 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1612023395494-1c4050b68647?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 12 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1624538000860-24716b9050f2?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 28 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1579014134953-1580d7f123f3?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 39 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 71 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Nhan (4)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1689287428894-9b52d1534a25?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 43 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1565206077209-0e7e57b6c152?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 44 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1589674781759-c21c37956a44?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 45 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 79 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

--    Day Chuyen (2)
INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 52 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");

INSERT INTO "ProductImage" ("productId", "imageUrl", "altText", "isThumbnail")
SELECT p."productId", 'https://images.unsplash.com/photo-1605884878538-6468614df578?w=800&auto=format&fit=crop&q=80', p."productName", TRUE
FROM "Product" p WHERE p."productId" = 53 AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."productId");
