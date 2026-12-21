export const LOW_STOCK_THRESHOLD = 5;

const toSafeQuantity = (val) => {
  const num = Number(val);
  if (Number.isNaN(num) || num < 0) return 0;
  return Math.floor(num);
};

export function getAvailableStock(
  variants = [],
  selectedColor = null,
  selectedSize = null,
  fallbackTotalStock = 0
) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return toSafeQuantity(fallbackTotalStock);
  }

  const matched = variants.filter((v) => {
    if (!v || v.status === "deleted" || v.status === "inactive") return false;
    if (selectedColor && v.color !== selectedColor) return false;
    if (selectedSize && v.size !== selectedSize) return false;
    return true;
  });

  if (matched.length === 0) {
    return 0;
  }

  return matched.reduce((sum, v) => sum + toSafeQuantity(v.stockQuantity), 0);
}

export function getOptionStock(
  variants = [],
  optionType,
  optionValue,
  otherSelectedValue = null
) {
  if (!Array.isArray(variants) || variants.length === 0) {
    return 0;
  }

  const otherType = optionType === "color" ? "size" : "color";

  return variants
    .filter((v) => {
      if (!v || v.status === "deleted" || v.status === "inactive") return false;
      if (v[optionType] !== optionValue) return false;
      if (otherSelectedValue && v[otherType] !== otherSelectedValue) return false;
      return true;
    })
    .reduce((sum, v) => sum + toSafeQuantity(v.stockQuantity), 0);
}

export function getStockStatusMeta(quantity) {
  if (quantity === undefined || quantity === null || quantity === "" || Number.isNaN(Number(quantity))) {
    return {
      state: "in",
      badgeText: "Còn hàng",
      shortBadgeText: "Còn hàng",
      detailText: "",
    };
  }

  const stock = toSafeQuantity(quantity);

  if (stock <= 0) {
    return {
      state: "out",
      badgeText: "Hết hàng",
      shortBadgeText: "Hết hàng",
      detailText: "Đã hết hàng",
    };
  }

  if (stock <= LOW_STOCK_THRESHOLD) {
    return {
      state: "low",
      badgeText: `Chỉ còn ${stock} sản phẩm`,
      shortBadgeText: `Chỉ còn ${stock}`,
      detailText: `Chỉ còn ${stock} sản phẩm có sẵn`,
    };
  }

  return {
    state: "in",
    badgeText: `Còn ${stock} sản phẩm`,
    shortBadgeText: `Còn ${stock}`,
    detailText: `Còn ${stock} sản phẩm có sẵn`,
  };
}
