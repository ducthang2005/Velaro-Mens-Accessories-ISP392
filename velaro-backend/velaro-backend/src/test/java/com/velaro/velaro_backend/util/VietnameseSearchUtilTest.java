package com.velaro.velaro_backend.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class VietnameseSearchUtilTest {

    @Test
    void normalizeHandlesVietnameseDiacriticsDStrokeAndSymbols() {
        assertEquals("dong ho nam", VietnameseSearchUtil.normalize("Đồng hồ Nam"));
        assertEquals("ao so mi trang", VietnameseSearchUtil.normalize("Áo sơ mi trắng"));
        assertEquals("that lung da bo", VietnameseSearchUtil.normalize("Thắt-lưng  da_bò!"));
        assertEquals("d", VietnameseSearchUtil.normalize("Đ"));
        assertEquals("", VietnameseSearchUtil.normalize("   ---  "));
        assertEquals("", VietnameseSearchUtil.normalize(null));
    }

    @Test
    void compactRemovesAllSpaces() {
        assertEquals("donghonam", VietnameseSearchUtil.compact(VietnameseSearchUtil.normalize("Đồng hồ nam")));
        assertEquals("vida", VietnameseSearchUtil.compact(VietnameseSearchUtil.normalize("v i   d a")));
    }

    @Test
    void scoreProductMatchesDiacriticsSpacingCompactAndReorderedTokens() {
        String name = "Đồng hồ nam Velaro Classic";
        String brand = "Velaro";
        String category = "Đồng hồ";
        String desc = "Chống nước 5ATM dây da Ý cao cấp";

        assertEquals(VietnameseSearchUtil.SCORE_EXACT_NAME,
                VietnameseSearchUtil.scoreProduct("dong ho nam velaro classic", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_PREFIX_NAME,
                VietnameseSearchUtil.scoreProduct("dong ho", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_CONTAINS_NAME,
                VietnameseSearchUtil.scoreProduct("velaro", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_ALL_TOKENS_NAME,
                VietnameseSearchUtil.scoreProduct("classic dong ho", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_COMPACT_NAME,
                VietnameseSearchUtil.scoreProduct("d ong ho", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_COMPACT_NAME,
                VietnameseSearchUtil.scoreProduct("dongho", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_COMPACT_NAME,
                VietnameseSearchUtil.scoreProduct("vel aro", name, brand, category, desc));
        assertEquals(VietnameseSearchUtil.SCORE_BRAND_OR_CATEGORY,
                VietnameseSearchUtil.scoreProduct("tissot", "Chronograph X", "Tissot", "Watch", desc));
        assertEquals(VietnameseSearchUtil.SCORE_DESCRIPTION,
                VietnameseSearchUtil.scoreProduct("chong nuoc 5atm", name, brand, category, desc));
        assertEquals(0,
                VietnameseSearchUtil.scoreProduct("tui xach", name, brand, category, desc));
    }

    @Test
    void scoreProductHandlesHyphenAndMultiSpacesAndAvoidsSingleCharCompactFalsePositive() {
        assertEquals(VietnameseSearchUtil.SCORE_PREFIX_NAME,
                VietnameseSearchUtil.scoreProduct("that-lung", "Thắt lưng da bò", "Velaro", "Thắt lưng", ""));
        assertEquals(VietnameseSearchUtil.SCORE_PREFIX_NAME,
                VietnameseSearchUtil.scoreProduct("vi   da", "Ví da Slim", "Velaro", "Ví da", ""));
        assertEquals(VietnameseSearchUtil.SCORE_PREFIX_NAME,
                VietnameseSearchUtil.scoreProduct("ao", "Áo polo nam", "Velaro", "Áo", ""));
        assertEquals(VietnameseSearchUtil.SCORE_COMPACT_NAME,
                VietnameseSearchUtil.scoreProduct("v i d a", "Ví da Slim", "Velaro", "Ví da", ""));

        // Single character query should not match via compact fallback
        assertEquals(0, VietnameseSearchUtil.scoreProduct(" ", "Ví da Slim", "Velaro", "Ví da", ""));
        assertEquals(0, VietnameseSearchUtil.scoreProduct("z", "Ví da Slim", "Velaro", "Ví da", ""));
    }

    @Test
    void scoreProductOrdersRelevanceProperly() {
        int exact = VietnameseSearchUtil.scoreProduct("vi da", "Ví da", "Velaro", "Ví", "");
        int prefix = VietnameseSearchUtil.scoreProduct("vi da", "Ví da nam cao cấp", "Velaro", "Ví", "");
        int contains = VietnameseSearchUtil.scoreProduct("vi da", "Combo ví da đen", "Velaro", "Combo", "");
        int compact = VietnameseSearchUtil.scoreProduct("vida", "Ví da nam cao cấp", "Velaro", "Ví", "");
        int desc = VietnameseSearchUtil.scoreProduct("vi da", "Hộp quà", "Velaro", "Quà", "Tặng kèm ví da");

        assertTrue(exact > prefix);
        assertTrue(prefix > contains);
        assertTrue(contains > compact);
        assertTrue(compact > desc);
    }
}
