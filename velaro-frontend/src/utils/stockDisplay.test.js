import { describe, it, expect } from "vitest";
import {
  LOW_STOCK_THRESHOLD,
  getAvailableStock,
  getOptionStock,
  getStockStatusMeta,
} from "./stockDisplay";

describe("stockDisplay", () => {
  const variants = [
    { variantId: 1, color: "Đen", size: "32", stockQuantity: 10, status: "active" },
    { variantId: 2, color: "Đen", size: "34", stockQuantity: 3, status: "active" },
    { variantId: 3, color: "Nâu", size: "32", stockQuantity: 0, status: "active" },
    { variantId: 4, color: "Nâu", size: "34", stockQuantity: 4, status: "active" },
    { variantId: 5, color: "Xanh", size: "34", stockQuantity: 99, status: "deleted" },
  ];

  it("sums total stock before selection and ignores deleted/inactive variants", () => {
    expect(getAvailableStock(variants, null, null, 0)).toBe(17);
  });

  it("narrows stock by color, size, or exact variant", () => {
    expect(getAvailableStock(variants, "Đen", null, 0)).toBe(13);
    expect(getAvailableStock(variants, null, "32", 0)).toBe(10);
    expect(getAvailableStock(variants, "Nâu", "32", 0)).toBe(0);
    expect(getAvailableStock(variants, "Đen", "34", 0)).toBe(3);
    expect(getAvailableStock(variants, "Xám", "32", 0)).toBe(0);
  });

  it("falls back to product totalStock when product has no variants", () => {
    expect(getAvailableStock([], null, null, 8)).toBe(8);
    expect(getAvailableStock([], null, null, 0)).toBe(0);
    expect(getAvailableStock([], null, null, undefined)).toBe(0);
  });

  it("computes option stock respecting the other selected attribute", () => {
    expect(getOptionStock(variants, "color", "Nâu", null)).toBe(4);
    expect(getOptionStock(variants, "color", "Nâu", "32")).toBe(0);
    expect(getOptionStock(variants, "color", "Đen", "32")).toBe(10);
    expect(getOptionStock(variants, "size", "32", "Nâu")).toBe(0);
    expect(getOptionStock(variants, "size", "34", "Đen")).toBe(3);
  });

  it("returns accurate stock status metadata for out, low, in, and undefined stock", () => {
    expect(LOW_STOCK_THRESHOLD).toBe(5);

    expect(getStockStatusMeta(0)).toEqual({
      state: "out",
      badgeText: "Hết hàng",
      shortBadgeText: "Hết hàng",
      detailText: "Đã hết hàng",
    });

    expect(getStockStatusMeta(1)).toEqual({
      state: "low",
      badgeText: "Chỉ còn 1 sản phẩm",
      shortBadgeText: "Chỉ còn 1",
      detailText: "Chỉ còn 1 sản phẩm có sẵn",
    });

    expect(getStockStatusMeta(5)).toEqual({
      state: "low",
      badgeText: "Chỉ còn 5 sản phẩm",
      shortBadgeText: "Chỉ còn 5",
      detailText: "Chỉ còn 5 sản phẩm có sẵn",
    });

    expect(getStockStatusMeta(6)).toEqual({
      state: "in",
      badgeText: "Còn 6 sản phẩm",
      shortBadgeText: "Còn 6",
      detailText: "Còn 6 sản phẩm có sẵn",
    });

    expect(getStockStatusMeta(undefined)).toEqual({
      state: "in",
      badgeText: "Còn hàng",
      shortBadgeText: "Còn hàng",
      detailText: "",
    });
  });
});
