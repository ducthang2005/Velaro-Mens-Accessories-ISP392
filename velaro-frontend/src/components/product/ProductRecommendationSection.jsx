import ProductCard from "./ProductCard";

const normalizeProductForCard = (item) => {
  const productId = item.productId ?? item.id;
  return {
    ...item,
    productId,
    imageUrl: item.imageUrl || item.thumbnailUrl || null,
    minPrice: item.minPrice ?? item.price ?? 0,
    status: item.status || "active",
    averageRating: item.averageRating ?? 0,
    reviewCount: item.reviewCount ?? 0,
  };
};

export default function ProductRecommendationSection({
  title,
  subtitle,
  products = [],
  onClearHistory,
  clearLabel = "Xóa lịch sử",
  onAddToCart,
  className = "",
}) {
  if (!Array.isArray(products) || products.length === 0) {
    return null;
  }

  return (
    <section className={`mt-12 pt-8 border-t border-borderColor ${className}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-luxury uppercase tracking-wide text-textPrimary">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-xs text-textSecondary">{subtitle}</p>
          )}
        </div>

        {onClearHistory && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs font-medium text-textSecondary hover:text-red-500 transition-colors cursor-pointer"
          >
            {clearLabel}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
        {products.map((item) => {
          const normalized = normalizeProductForCard(item);
          return (
            <ProductCard
              key={normalized.productId}
              product={normalized}
              onAddToCart={onAddToCart}
            />
          );
        })}
      </div>
    </section>
  );
}
