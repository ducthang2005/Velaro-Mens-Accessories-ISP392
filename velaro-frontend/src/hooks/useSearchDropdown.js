import { useState, useEffect, useCallback, useRef } from "react";
import searchService from "../services/searchService";

const SEARCH_HISTORY_KEY = "velaro_search_history";
const VIEWED_PRODUCTS_KEY = "velaro_viewed_products";
const MAX_HISTORY_ITEMS = 10;

export const getStoredSearchHistory = () => {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const getStoredViewedProducts = () => {
  try {
    const raw = localStorage.getItem(VIEWED_PRODUCTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveViewedProduct = (product) => {
  if (!product || !product.id) return;
  try {
    const current = getStoredViewedProducts();
    const filtered = current.filter((item) => item.id !== product.id);
    const updated = [
      {
        id: product.id,
        productName: product.productName,
        minPrice: product.minPrice || product.price || 0,
        thumbnailUrl: product.thumbnailUrl || product.imageUrl || null,
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(VIEWED_PRODUCTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Lỗi lưu sản phẩm vừa xem:", e);
  }
};

export default function useSearchDropdown() {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ suggestions: [], products: [] });
  const [searchHistory, setSearchHistory] = useState(getStoredSearchHistory);
  const [viewedProducts, setViewedProducts] = useState(getStoredViewedProducts);

  const debounceTimerRef = useRef(null);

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
      const filtered = current.filter((k) => k.toLowerCase() !== cleanTerm.toLowerCase());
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
    try {
      localStorage.removeItem(VIEWED_PRODUCTS_KEY);
      setViewedProducts([]);
    } catch (e) {
      console.error("Lỗi xóa lịch sử xem:", e);
    }
  }, []);

  // Debounced API call khi query thay đổi
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ suggestions: [], products: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const data = await searchService.getAutocomplete(trimmed, 4);
        setResults({
          suggestions: data.suggestions || [],
          products: data.products || [],
        });
      } catch (err) {
        console.error("Lỗi gọi autocomplete:", err);
        setResults({ suggestions: [], products: [] });
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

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
