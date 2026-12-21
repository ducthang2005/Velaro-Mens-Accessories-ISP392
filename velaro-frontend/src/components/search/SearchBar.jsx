import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, CornerDownLeft, X } from "lucide-react";
import useSearchDropdown from "../../hooks/useSearchDropdown";
import SearchDropdown from "./SearchDropdown";
import { ROUTES } from "../../constants/routes";
import { getProductDetailUrl } from "../../utils/slugify";

export default function SearchBar({
  isMobile = false,
  onAfterNavigate,
  className = "",
  inputClassName = "",
  placeholder = "Tìm sản phẩm, phụ kiện cao cấp...",
}) {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const {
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
  } = useSearchDropdown();

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setIsFocused]);

  const handleFocus = () => {
    refreshHistoryAndViews();
    setIsFocused(true);
  };

  const handleNavigateToSearch = (searchTerm) => {
    const term = (searchTerm != null ? searchTerm : query).trim();
    if (term) {
      saveSearchHistory(term);
      navigate(`/products?search=${encodeURIComponent(term)}`);
    } else {
      navigate(ROUTES.PRODUCTS);
    }
    setIsFocused(false);
    if (onAfterNavigate) {
      onAfterNavigate();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleNavigateToSearch();
  };

  const handleSelectKeyword = (keyword) => {
    setQuery(keyword);
    handleNavigateToSearch(keyword);
  };

  const handleSelectProduct = (product) => {
    const trimmed = query.trim();
    if (trimmed) {
      saveSearchHistory(trimmed);
    }
    setIsFocused(false);
    if (product) {
      navigate(getProductDetailUrl(product));
    }
    if (onAfterNavigate) {
      onAfterNavigate();
    }
  };

  const handleClearInput = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div ref={wrapperRef} className={`relative ${isMobile ? "w-full" : ""} ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555b60] dark:text-[#8a857d] pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          placeholder={placeholder}
          aria-label="Tìm kiếm sản phẩm"
          className={`h-10 w-52 md:w-64 lg:w-72 xl:w-80 rounded-full border border-[#dfd9cf] bg-transparent pl-10 pr-14 text-xs outline-none transition-all duration-300 focus:border-[#a77d45] focus:ring-2 focus:ring-[#a77d45]/20 focus:w-80 lg:focus:w-96 dark:border-white/15 dark:text-[#f5f0e8] dark:placeholder-[#8a857d] ${
            isMobile ? "w-full focus:w-full" : ""
          } ${inputClassName}`}
        />

        {/* Nút Clear hoặc Enter icon */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={handleClearInput}
              aria-label="Xóa nội dung"
              className="p-1 text-[#8a857d] hover:text-[#25282b] dark:hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Tìm kiếm"
            className="flex h-6 w-6 items-center justify-center rounded-md bg-[#efe9df]/70 text-[#8a857d] hover:bg-[#a77d45] hover:text-white dark:bg-white/10 dark:text-[#e8e3da] dark:hover:bg-[#cca43b] dark:hover:text-black transition-colors"
          >
            <CornerDownLeft className="h-3 w-3" />
          </button>
        </div>
      </form>

      {/* Hiển thị dropdown nếu đang focus */}
      {isFocused && (
        <SearchDropdown
          mode={mode}
          query={query}
          results={results}
          emptyRecommendations={emptyRecommendations}
          loading={loading}
          searchHistory={searchHistory}
          viewedProducts={viewedProducts}
          onSelectKeyword={handleSelectKeyword}
          onSelectProduct={handleSelectProduct}
          onClearSearchHistory={clearSearchHistory}
          onClearViewed={clearViewedHistory}
          className={isMobile ? "left-0 right-0 max-w-full" : "left-0"}
        />
      )}
    </div>
  );
}
