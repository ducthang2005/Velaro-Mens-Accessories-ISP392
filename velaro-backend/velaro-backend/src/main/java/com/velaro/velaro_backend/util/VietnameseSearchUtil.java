package com.velaro.velaro_backend.util;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

public final class VietnameseSearchUtil {

    public static final int SCORE_EXACT_NAME = 100;
    public static final int SCORE_PREFIX_NAME = 90;
    public static final int SCORE_CONTAINS_NAME = 80;
    public static final int SCORE_ALL_TOKENS_NAME = 70;
    public static final int SCORE_COMPACT_NAME = 65;
    public static final int SCORE_BRAND_OR_CATEGORY = 55;
    public static final int SCORE_ALL_TOKENS_META = 45;
    public static final int SCORE_DESCRIPTION = 30;
    public static final int MIN_COMPACT_LENGTH = 2;

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9]+");

    private VietnameseSearchUtil() {
    }

    public static String normalize(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }
        String lowered = input.toLowerCase(Locale.ROOT)
                .replace('đ', 'd')
                .replace('Đ', 'd');
        String decomposed = Normalizer.normalize(lowered, Normalizer.Form.NFD);
        String stripped = COMBINING_MARKS.matcher(decomposed).replaceAll("");
        return NON_ALPHANUMERIC.matcher(stripped).replaceAll(" ").trim();
    }

    public static String compact(String normalized) {
        if (normalized == null || normalized.isEmpty()) {
            return "";
        }
        return normalized.replace(" ", "");
    }

    public static List<String> tokenize(String normalized) {
        if (normalized == null || normalized.isBlank()) {
            return List.of();
        }
        return Arrays.stream(normalized.split(" "))
                .filter(token -> !token.isEmpty())
                .toList();
    }

    public static int scoreProduct(String query, String name, String brand, String category, String description) {
        String normQuery = normalize(query);
        if (normQuery.isEmpty()) {
            return 0;
        }

        String compactQuery = compact(normQuery);
        List<String> tokens = tokenize(normQuery);
        boolean allowCompact = compactQuery.length() >= MIN_COMPACT_LENGTH;

        String normName = normalize(name);
        if (normName.equals(normQuery)) {
            return SCORE_EXACT_NAME;
        }
        if (normName.startsWith(normQuery)) {
            return SCORE_PREFIX_NAME;
        }
        if (normName.contains(normQuery)) {
            return SCORE_CONTAINS_NAME;
        }
        if (containsAllTokens(normName, tokens)) {
            return SCORE_ALL_TOKENS_NAME;
        }
        if (allowCompact && compact(normName).contains(compactQuery)) {
            return SCORE_COMPACT_NAME;
        }

        String normBrand = normalize(brand);
        String normCat = normalize(category);
        if (normBrand.contains(normQuery) || normCat.contains(normQuery)
                || (allowCompact && (compact(normBrand).contains(compactQuery)
                        || compact(normCat).contains(compactQuery)))) {
            return SCORE_BRAND_OR_CATEGORY;
        }

        String combinedMeta = normName + " " + normBrand + " " + normCat;
        if (containsAllTokens(combinedMeta, tokens)) {
            return SCORE_ALL_TOKENS_META;
        }

        String normDesc = normalize(description);
        if (normDesc.contains(normQuery) || containsAllTokens(combinedMeta + " " + normDesc, tokens)) {
            return SCORE_DESCRIPTION;
        }

        return 0;
    }

    private static boolean containsAllTokens(String target, List<String> tokens) {
        if (tokens.isEmpty() || target.isEmpty()) {
            return false;
        }
        List<String> targetTokens = tokenize(target);
        for (String token : tokens) {
            boolean matched = false;
            for (String targetToken : targetTokens) {
                if (targetToken.startsWith(token)) {
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                return false;
            }
        }
        return true;
    }
}
