import React from "react";
import { Search, RotateCcw, Eye, ArrowRight, Loader2 } from "lucide-react";

const formatPrice = (price) => {
  if (price == null) return "0 đ";
  return new Intl.NumberFormat("vi-VN").format(price) + " đ";
};

export default function SearchDropdown({
  mode,
  query,
  results,
  loading,
  searchHistory = [],
  viewedProducts = [],
  onSelectKeyword,
  onSelectProduct,
  onClearViewed,
  className = "",
}) {
  const { suggestions = [], products = [] } = results || {};

  return (
    <div
      className={`absolute left-0 right-0 top-[calc(100%+8px)] z-50 w-full min-w-[340px] max-w-[460px] overflow-hidden rounded-2xl border border-[#ded8ce] bg-[#fbf9f5]/98 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.12)] backdrop-blur-2xl transition-all duration-200 dark:border-white/10 dark:bg-[#181614]/98 animate-fadeIn ${className}`}
      onMouseDown={(e) => {
        // Ngăn chặn input bị blur khi click vào bên trong dropdown
        e.preventDefault();
      }}
    >
      {/* ========================================================
          CHẾ ĐỘ A: ĐANG GÕ VÀ CÓ KẾT QUẢ / LOADING / KHÔNG KẾT QUẢ
         ======================================================== */}
      {mode === "LOADING" && (
        <div className="flex items-center justify-center py-6 text-xs text-[#8a857d] dark:text-[#a59e94] gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#a77d45] dark:text-[#cca43b]" />
          <span>Đang tìm gợi ý...</span>
        </div>
      )}

      {mode === "NO_RESULTS" && (
        <div className="py-5 text-center">
          <p className="text-xs text-[#8a857d] dark:text-[#a59e94]">
            Không tìm thấy sản phẩm phù hợp với &ldquo;
            <span className="font-semibold text-[#25282b] dark:text-[#f7f2e9]">
              {query}
            </span>
            &rdquo;
          </p>
          <button
            type="button"
            onClick={() => onSelectKeyword(query)}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#a77d45] hover:underline dark:text-[#cca43b]"
          >
            Tìm kiếm &ldquo;{query}&rdquo; trên toàn cửa hàng{" "}
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}

      {mode === "RESULTS" && (
        <div className="space-y-4">
          {/* Section: Gợi ý từ khóa */}
          {suggestions.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a77d45] dark:text-[#cca43b]">
                  Gợi ý từ khóa
                </span>
              </div>
              <ul className="space-y-0.5">
                {suggestions.slice(0, 5).map((term, index) => (
                  <li key={`sugg-${index}`}>
                    <button
                      type="button"
                      onClick={() => onSelectKeyword(term)}
                      className="group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#33373a] transition-colors hover:bg-[#efe9df]/70 dark:text-[#ddd6ca] dark:hover:bg-white/5"
                    >
                      <Search className="h-3.5 w-3.5 text-[#8a857d] transition-colors group-hover:text-[#a77d45] dark:text-[#8a857d] dark:group-hover:text-[#cca43b] shrink-0" />
                      <span className="line-clamp-1 group-hover:text-[#a77d45] dark:group-hover:text-[#cca43b]">
                        {term}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section: Sản phẩm tiêu biểu */}
          {products.length > 0 && (
            <div className="pt-2 border-t border-[#ded8ce]/70 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a77d45] dark:text-[#cca43b]">
                  Sản phẩm tiêu biểu
                </span>
              </div>
              <div className="space-y-1.5">
                {products.slice(0, 4).map((prod) => (
                  <button
                    key={`prod-${prod.id}`}
                    type="button"
                    onClick={() => onSelectProduct(prod)}
                    className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-all hover:bg-[#efe9df]/70 dark:hover:bg-white/5"
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#ded8ce]/80 bg-white dark:border-white/10 dark:bg-[#23201d]">
                      {prod.thumbnailUrl ? (
                        <img
                          src={prod.thumbnailUrl}
                          alt={prod.productName}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                          Ảnh
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-[#25282b] transition-colors group-hover:text-[#a77d45] dark:text-[#f7f2e9] dark:group-hover:text-[#cca43b]">
                        {prod.productName}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#a77d45] dark:text-[#cca43b]">
                        {formatPrice(prod.minPrice)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          CHẾ ĐỘ B: FOCUS TRỐNG (TỪ KHÓA VỪA TÌM + SẢN PHẨM VỪA XEM)
         ======================================================== */}
      {mode === "EMPTY_FOCUS" && (
        <div className="space-y-4">
          {/* Section 1: Từ khóa vừa tìm */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[#33373a] dark:text-[#e8e3da]">
              <RotateCcw className="h-3.5 w-3.5 text-[#8a857d] dark:text-[#a59e94]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#33373a] dark:text-[#e8e3da]">
                Từ khóa vừa tìm
              </span>
            </div>

            {searchHistory.length === 0 ? (
              <p className="px-2 py-1 text-xs italic text-[#8a857d] dark:text-[#a59e94]">
                Chưa có lịch sử tìm kiếm
              </p>
            ) : (
              <ul className="space-y-0.5">
                {searchHistory.slice(0, 5).map((term, index) => (
                  <li key={`hist-${index}`}>
                    <button
                      type="button"
                      onClick={() => onSelectKeyword(term)}
                      className="group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#33373a] transition-colors hover:bg-[#efe9df]/70 dark:text-[#ddd6ca] dark:hover:bg-white/5"
                    >
                      <RotateCcw className="h-3 w-3 text-[#8a857d] transition-colors group-hover:text-[#a77d45] dark:text-[#8a857d] dark:group-hover:text-[#cca43b] shrink-0 opacity-70" />
                      <span className="line-clamp-1 group-hover:text-[#a77d45] dark:group-hover:text-[#cca43b]">
                        {term}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Section 2: Sản phẩm vừa xem */}
          <div className="pt-2 border-t border-[#ded8ce]/70 dark:border-white/10">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#33373a] dark:text-[#e8e3da]">
                <Eye className="h-3.5 w-3.5 text-[#8a857d] dark:text-[#a59e94]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#33373a] dark:text-[#e8e3da]">
                  Sản phẩm vừa xem
                </span>
              </div>
              {viewedProducts.length > 0 && (
                <button
                  type="button"
                  onClick={onClearViewed}
                  className="text-[11px] font-medium text-[#8a857d] hover:text-red-500 dark:text-[#a59e94] dark:hover:text-red-400 transition-colors"
                >
                  Xóa lịch sử
                </button>
              )}
            </div>

            {viewedProducts.length === 0 ? (
              <p className="px-2 py-1 text-xs italic text-[#8a857d] dark:text-[#a59e94]">
                Chưa có sản phẩm vừa xem
              </p>
            ) : (
              <div className="space-y-1.5">
                {viewedProducts.slice(0, 4).map((prod) => (
                  <button
                    key={`viewed-${prod.id}`}
                    type="button"
                    onClick={() => onSelectProduct(prod)}
                    className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-all hover:bg-[#efe9df]/70 dark:hover:bg-white/5"
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#ded8ce]/80 bg-white dark:border-white/10 dark:bg-[#23201d]">
                      {prod.thumbnailUrl ? (
                        <img
                          src={prod.thumbnailUrl}
                          alt={prod.productName}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                          Ảnh
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-[#25282b] transition-colors group-hover:text-[#a77d45] dark:text-[#f7f2e9] dark:group-hover:text-[#cca43b]">
                        {prod.productName}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#a77d45] dark:text-[#cca43b]">
                        {formatPrice(prod.minPrice)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
