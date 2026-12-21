import { useState, useEffect, useCallback, useRef } from "react";
import searchService from "../services/searchService";

export const SEARCH_HISTORY_KEY = "velaro_search_history";
export const VIEWED_PRODUCTS_KEY = "velaro_viewed_products";
const MAX_HISTORY_ITEMS = 10;

export const getStoredSearchHistory = () => {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const getStoredViewedProducts = () => {
  try {
    const raw = localStorage.getItem(VIEWED_PRODUCTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const clearStoredViewedProducts = () => {
  try {
    localStorage.removeItem(VIEWED_PRODUCTS_KEY);
  } catch (e) {
    console.error("Lỗi xóa lịch sử xem:", e);
  }
};

export const saveViewedProduct = (product) => {
  const id = product?.id ?? product?.productId;
  if (!id) return;
  try {
    const current = getStoredViewedProducts();
    const filtered = current.filter(
      (item) => Number(item?.id ?? item?.productId) !== Number(id)
    );
    const thumb = product.thumbnailUrl || product.imageUrl || null;
    const updated = [
      {
        id,
        productId: id,
        productName: product.productName || product.name || "",
        minPrice: product.minPrice ?? product.price ?? 0,
        thumbnailUrl: thumb,
        imageUrl: product.imageUrl || thumb,
        categoryName: product.categoryName || null,
        brandName: product.brandName || null,
        status: product.status || "active",
        totalStock: product.totalStock,
        averageRating: product.averageRating ?? 0,
        reviewCount: product.reviewCount ?? 0,
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(VIEWED_PRODUCTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Lỗi lưu sản phẩm vừa xem:", e);
  }
};

const EMPTY_RESULTS = { suggestions: [], products: [], relatedProducts: [] };

export default function useSearchDropdown() {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [emptyRecommendations, setEmptyRecommendations] = useState([]);
  const [searchHistory, setSearchHistory] = useState(getStoredSearchHistory);
  const [viewedProducts, setViewedProducts] = useState(getStoredViewedProducts);

  const debounceTimerRef = useRef(null);
  const requestIdRef = useRef(0);
  const emptyReqIdRef = useRef(0);

  // Cập nhật history & viewed khi focus vào input
  const refreshHistoryAndViews = useCallback(() => {
    setSearchHistory(getStoredSearchHistory());
    setViewedProducts(getStoredViewedProducts());
  }, []);

  const saveSearchHistory = useCallback((term) => {
    if (!term || !term.trim()) return;
    const cleanTerm = term.trim();
    try {
      const current = getStoredSearchHistory();
      const filtered = current.filter(
        (k) => k.toLowerCase() !== cleanTerm.toLowerCase()
      );
      const updated = [cleanTerm, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
      setSearchHistory(updated);
    } catch (e) {
      console.error("Lỗi lưu lịch sử tìm kiếm:", e);
    }
  }, []);

  const clearSearchHistory = useCallback(() => {
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
      setSearchHistory([]);
    } catch (e) {
      console.error("Lỗi xóa lịch sử tìm kiếm:", e);
    }
  }, []);

  const clearViewedHistory = useCallback(() => {
    clearStoredViewedProducts();
    setViewedProducts([]);
  }, []);

  // Debounced API call khi query thay đổi (kèm requestId chống race condition)
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = query.trim();
    if (!trimmed) {
      requestIdRef.current += 1;
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }

    setLoading(true);
    const currentReqId = ++requestIdRef.current;

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const data = await searchService.getAutocomplete(trimmed, 4);
        if (currentReqId !== requestIdRef.current) return;
        setResults({
          suggestions: data.suggestions || [],
          products: data.products || [],
          relatedProducts: data.relatedProducts || [],
        });
      } catch (err) {
        if (currentReqId !== requestIdRef.current) return;
        console.error("Lỗi gọi autocomplete:", err);
        setResults(EMPTY_RESULTS);
      } finally {
        if (currentReqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

  // Gợi ý "Có thể bạn quan tâm" khi focus vào ô tìm kiếm trống
  useEffect(() => {
    if (!isFocused || query.trim().length > 0) return;

    const latestViewed = viewedProducts[0];
    const latestViewedId = latestViewed?.id ?? latestViewed?.productId;
    const excludeIds = viewedProducts
      .map((item) => item?.id ?? item?.productId)
      .filter(Boolean);
    const latestQuery = searchHistory[0];

    const currentReqId = ++emptyReqIdRef.current;
    searchService
      .getRecommendations({
        productId: latestViewedId || undefined,
        q: !latestViewedId && latestQuery ? latestQuery : undefined,
        excludeIds,
        limit: 4,
      })
      .then((items) => {
        if (currentReqId !== emptyReqIdRef.current) return;
        setEmptyRecommendations(items || []);
      })
      .catch(() => {
        if (currentReqId !== emptyReqIdRef.current) return;
        setEmptyRecommendations([]);
      });
  }, [isFocused, query, viewedProducts, searchHistory]);

  // Mode xác định giao diện dropdown
  const hasQuery = query.trim().length > 0;
  const hasResults =
    results.suggestions.length > 0 || results.products.length > 0;

  let mode = "IDLE";
  if (!hasQuery) {
    mode = "EMPTY_FOCUS";
  } else if (loading) {
    mode = "LOADING";
  } else if (hasResults) {
    mode = "RESULTS";
  } else {
    mode = "NO_RESULTS";
  }

  return {
    query,
    setQuery,
    isFocused,
    setIsFocused,
    results,
    emptyRecommendations,
    loading,
    searchHistory,
    viewedProducts,
    saveSearchHistory,
    clearSearchHistory,
    clearViewedHistory,
    refreshHistoryAndViews,
    mode,
  };
}
