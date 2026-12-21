import { describe, it, expect } from "vitest";
import {
  normalizeSearchText,
  compactSearchText,
  scoreProductMatch,
  getRelatedProducts,
  SCORE_EXACT_NAME,
  SCORE_PREFIX_NAME,
  SCORE_CONTAINS_NAME,
  SCORE_ALL_TOKENS_NAME,
  SCORE_COMPACT_NAME,
  SCORE_BRAND_OR_CATEGORY,
  SCORE_DESCRIPTION,
} from "./searchMatch";

describe("searchMatch", () => {
  it("normalizes Vietnamese diacritics, đ/Đ, extra spaces, and punctuation", () => {
    expect(normalizeSearchText("Đồng hồ Nam")).toBe("dong ho nam");
    expect(normalizeSearchText("Áo sơ mi trắng")).toBe("ao so mi trang");
    expect(normalizeSearchText("Thắt-lưng  da_bò!")).toBe("that lung da bo");
    expect(normalizeSearchText("Đ")).toBe("d");
    expect(normalizeSearchText("  ---  ")).toBe("");
    expect(compactSearchText(normalizeSearchText("v i   d a"))).toBe("vida");
  });

  it("scores special Vietnamese search inputs accurately", () => {
    const watch = {
      productId: 1,
      productName: "Đồng hồ nam Velaro Classic",
      brandName: "Velaro",
      categoryName: "Đồng hồ",
      description: "Chống nước 5ATM dây da Ý cao cấp",
      status: "active",
    };

    expect(scoreProductMatch(watch, "dong ho nam velaro classic")).toBe(SCORE_EXACT_NAME);
    expect(scoreProductMatch(watch, "dong ho")).toBe(SCORE_PREFIX_NAME);
    expect(scoreProductMatch(watch, "velaro")).toBe(SCORE_CONTAINS_NAME);
    expect(scoreProductMatch(watch, "classic dong ho")).toBe(SCORE_ALL_TOKENS_NAME);
    expect(scoreProductMatch(watch, "d ong ho")).toBe(SCORE_COMPACT_NAME);
    expect(scoreProductMatch(watch, "dongho")).toBe(SCORE_COMPACT_NAME);
    expect(scoreProductMatch(watch, "vel aro")).toBe(SCORE_COMPACT_NAME);
    expect(scoreProductMatch(watch, "chong nuoc 5atm")).toBe(SCORE_DESCRIPTION);
    expect(scoreProductMatch(watch, "tui xach")).toBe(0);

    expect(
      scoreProductMatch(
        { productName: "Chronograph X", brandName: "Tissot", categoryName: "Watch" },
        "tissot"
      )
    ).toBe(SCORE_BRAND_OR_CATEGORY);

    expect(
      scoreProductMatch(
        { productName: "Thắt lưng da bò", brandName: "Velaro", categoryName: "Thắt lưng" },
        "that-lung"
      )
    ).toBe(SCORE_PREFIX_NAME);

    expect(
      scoreProductMatch(
        { productName: "Ví da Slim", brandName: "Velaro", categoryName: "Ví da" },
        "v i d a"
      )
    ).toBe(SCORE_COMPACT_NAME);

    // Avoid false positives for single-character compact queries
    expect(
      scoreProductMatch(
        { productName: "Ví da Slim", brandName: "Velaro", categoryName: "Ví da" },
        "z"
      )
    ).toBe(0);
    expect(
      scoreProductMatch(
        { productName: "Ví da Slim", brandName: "Velaro", categoryName: "Ví da" },
        "   "
      )
    ).toBe(0);
  });

  it("recommends related products by category, brand, token, and backfills newest active", () => {
    const products = [
      { productId: 1, productName: "Ví da Velaro A1", categoryName: "Ví da", brandName: "Velaro", status: "active" },
      { productId: 2, productName: "Ví da Tissot B1", categoryName: "Ví da", brandName: "Tissot", status: "active" },
      { productId: 3, productName: "Đồng hồ Velaro C1", categoryName: "Đồng hồ", brandName: "Velaro", status: "active" },
      { productId: 4, productName: "Ví da Velaro D1", categoryName: "Ví da", brandName: "Velaro", status: "active" },
      { productId: 5, productName: "Thắt lưng Tissot E1", categoryName: "Thắt lưng", brandName: "Tissot", status: "active" },
      { productId: 6, productName: "Ví da Velaro Hidden", categoryName: "Ví da", brandName: "Velaro", status: "inactive" },
    ];

    const related = getRelatedProducts(products, [products[0]], [1, 4], 3);
    expect(related.map((p) => p.productId)).toEqual([2, 3, 5]);
  });
});
