import { describe, it, expect } from "vitest";
import {
  slugify,
  getProductDetailUrl,
  getComboDetailUrl,
  getCategoryUrl,
  extractIdFromSlug,
} from "./slugify";

describe("slugify utilities", () => {
  it("normalizes Vietnamese accents and special characters", () => {
    expect(slugify("Thắt lưng da bò Velaro Đen!")).toBe("that-lung-da-bo-velaro-den");
    expect(slugify("")).toBe("");
  });

  it("builds SEO-friendly product and combo detail URLs", () => {
    expect(getProductDetailUrl({ productId: 72, productName: "Thắt lưng Velaro A1" })).toBe(
      "/products/that-lung-velaro-a1-72"
    );
    expect(getComboDetailUrl(5, "Combo Velaro Trẻ Trung")).toBe(
      "/combo/combo-velaro-tre-trung-5"
    );
    expect(getProductDetailUrl(null)).toBe("/products");
    expect(getComboDetailUrl(null)).toBe("/combos");
  });

  it("builds category URL and extracts numeric ID from slug", () => {
    expect(getCategoryUrl("Đồng hồ nam")).toBe("/products?category=dong-ho-nam");
    expect(extractIdFromSlug("that-lung-velaro-a1-72")).toBe("72");
    expect(extractIdFromSlug("72")).toBe("72");
    expect(extractIdFromSlug("")).toBeNull();
  });
});
