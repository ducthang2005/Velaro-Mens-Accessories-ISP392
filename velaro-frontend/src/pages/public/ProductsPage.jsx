import { useEffect, useState, useMemo } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import brandService from "../../services/brandService";
import ProductTopFilters from "../../components/product/ProductTopFilters";
import ProductGrid from "../../components/product/ProductGrid";
import ProductRecommendationSection from "../../components/product/ProductRecommendationSection";
import AiChatBox from "../../components/ai/AiChatBox";
import { useLocation, useSearchParams } from "react-router-dom";
import { slugify } from "../../utils/slugify";
import { scoreProductMatch, getRelatedProducts } from "../../utils/searchMatch";
import {
  getStoredViewedProducts,
  clearStoredViewedProducts,
} from "../../hooks/useSearchDropdown";

export default function ProductsPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- BỘ LỌC TỪ QUERY PARAMS / STATE ---
  const [search, setSearch] = useState(() => searchParams.get("search") || location.state?.searchTerm || "");
  const [selectedCategoryName, setSelectedCategoryName] = useState(() => location.state?.filterCategoryName || null);
  const [selectedBrandNames, setSelectedBrandNames] = useState(() => {
    if (location.state?.filterBrandName) return [location.state.filterBrandName];
    const b = searchParams.get("brand");
    return b ? b.split(",").filter(Boolean) : [];
  });
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });

  const [sortBy, setSortBy] = useState(() => searchParams.get("sort") || "latest");
  const [hasExplicitSort, setHasExplicitSort] = useState(() => Boolean(searchParams.get("sort")));
  const [viewedProducts, setViewedProducts] = useState(getStoredViewedProducts);

  useEffect(() => {
    setViewedProducts(getStoredViewedProducts());
  }, [location.key, search]);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [productsData, categoriesData, brandsData] = await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
          brandService.getAll()
        ]);

        setProducts(productsData || []);
        setCategories(categoriesData || []);
        setBrands(brandsData || []);
      } catch (error) {
        console.error("Lỗi khi load dữ liệu Catalogue:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Đồng bộ từ URL searchParams sang state bộ lọc
  useEffect(() => {
    // 1. Category từ URL
    const catQuery = searchParams.get("category");
    if (catQuery && categories.length > 0) {
      const targetSlug = slugify(catQuery);
      const matched = categories.find(
        (c) =>
          slugify(c.categoryName || c.name) === targetSlug ||
          (c.categoryName || c.name).toLowerCase() === catQuery.toLowerCase()
      );
      if (matched) {
        setSelectedCategoryName(matched.categoryName || matched.name);
      } else {
        setSelectedCategoryName(catQuery);
      }
    } else if (!catQuery && !location.state?.filterCategoryName) {
      setSelectedCategoryName(null);
    }

    // 2. Brand từ URL
    const brandQuery = searchParams.get("brand");
    if (brandQuery && brands.length > 0) {
      const brandSlugs = brandQuery.split(",").map(slugify);
      const matchedBrands = brands
        .filter((b) => brandSlugs.includes(slugify(b.brandName || b.name)))
        .map((b) => b.brandName || b.name);
      if (matchedBrands.length > 0) {
        setSelectedBrandNames(matchedBrands);
      }
    } else if (!brandQuery && !location.state?.filterBrandName) {
      setSelectedBrandNames([]);
    }

    // 3. Search từ URL
    const searchQuery = searchParams.get("search");
    if (searchQuery !== null) {
      setSearch(searchQuery);
    }

    // 4. Sort từ URL
    const sortQuery = searchParams.get("sort");
    if (sortQuery) {
      setSortBy(sortQuery);
      setHasExplicitSort(true);
    } else {
      setHasExplicitSort(false);
    }
  }, [searchParams, categories, brands]);

  // Hỗ trợ backwards navigation qua location.state
  useEffect(() => {
    if (typeof location.state?.searchTerm === "string") {
      setSearch(location.state.searchTerm);
    }

    if (location.state?.filterBrandName) {
      setSelectedBrandNames([location.state.filterBrandName]);
    }

    if (location.state && "filterCategoryName" in location.state) {
      const catName = location.state.filterCategoryName;
      setSelectedCategoryName(catName);
      if (catName) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.set("category", slugify(catName));
          return next;
        }, { replace: true });
      }
    }
  }, [location.state]);

  // --- CÁC HÀM XỬ LÝ LỌC & CẬP NHẬT URL ---
  const handleCategoryChange = (catName) => {
    setSelectedCategoryName(catName);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (catName) {
        next.set("category", slugify(catName));
      } else {
        next.delete("category");
      }
      return next;
    }, { replace: true });
  };

  const handleBrandChange = (newBrandNames) => {
    setSelectedBrandNames(newBrandNames);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newBrandNames && newBrandNames.length > 0) {
        next.set("brand", newBrandNames.map(slugify).join(","));
      } else {
        next.delete("brand");
      }
      return next;
    }, { replace: true });
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val.trim()) {
        next.set("search", val.trim());
      } else {
        next.delete("search");
      }
      return next;
    }, { replace: true });
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    setHasExplicitSort(true);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newSort) {
        next.set("sort", newSort);
      } else {
        next.delete("sort");
      }
      return next;
    }, { replace: true });
  };

  const handleClearAll = () => {
    setSelectedCategoryName(null);
    setSelectedBrandNames([]);
    setPriceRange({ min: "", max: "" });
    setSearch("");
    setSortBy("latest");
    setHasExplicitSort(false);
    setSearchParams({}, { replace: true });
  };

  const handleClearViewed = () => {
    clearStoredViewedProducts();
    setViewedProducts([]);
  };

  // --- LUỒNG TỰ ĐỘNG LỌC & CHẤM ĐIỂM ---
  const trimmedSearch = search.trim();
  const scoredFiltered = useMemo(() => {
    const entries = [];
    for (const p of products) {
      if (p.status !== "active") continue;

      // 1. Search (tiếng Việt không dấu, chịu lỗi khoảng trắng, đa trường)
      let searchScore = 0;
      if (trimmedSearch) {
        searchScore = scoreProductMatch(p, trimmedSearch);
        if (searchScore <= 0) continue;
      }

      // 2. Danh mục
      if (selectedCategoryName) {
        const pCatSlug = slugify(p.categoryName || "");
        const targetSlug = slugify(selectedCategoryName);
        if (pCatSlug !== targetSlug && p.categoryName?.toLowerCase() !== selectedCategoryName.toLowerCase()) {
          continue;
        }
      }

      // 3. Thương hiệu
      if (selectedBrandNames.length > 0) {
        const brandSlugs = selectedBrandNames.map(slugify);
        const pBrandSlug = slugify(p.brandName || "");
        if (!selectedBrandNames.includes(p.brandName) && !brandSlugs.includes(pBrandSlug)) {
          continue;
        }
      }

      // 4. Khoảng giá
      const price = p.minPrice || p.price || 0;
      if (priceRange.min && Number(price) < Number(priceRange.min)) continue;
      if (priceRange.max && Number(price) > Number(priceRange.max)) continue;

      entries.push({ product: p, score: searchScore });
    }
    return entries;
  }, [products, trimmedSearch, selectedCategoryName, selectedBrandNames, priceRange]);

  const sortedAndFiltered = useMemo(() => {
    const preferRelevance = Boolean(trimmedSearch) && !hasExplicitSort;
    return [...scoredFiltered]
      .sort((a, b) => {
        const priceA = a.product.minPrice || a.product.price || 0;
        const priceB = b.product.minPrice || b.product.price || 0;

        if (sortBy === "priceAsc") {
          return priceA - priceB || b.score - a.score;
        }
        if (sortBy === "priceDesc") {
          return priceB - priceA || b.score - a.score;
        }
        if (preferRelevance) {
          return b.score - a.score || (b.product.productId || 0) - (a.product.productId || 0);
        }
        return (b.product.productId || 0) - (a.product.productId || 0);
      })
      .map((entry) => entry.product);
  }, [scoredFiltered, sortBy, trimmedSearch, hasExplicitSort]);

  const relatedSearchProducts = useMemo(() => {
    if (!trimmedSearch || loading || products.length === 0) return [];
    const excludeIds = sortedAndFiltered.map((p) => p.productId);
    const anchors = sortedAndFiltered.slice(0, 3);
    return getRelatedProducts(products, anchors, excludeIds, 4);
  }, [trimmedSearch, loading, products, sortedAndFiltered]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Thêm vào giỏ:", product.productId);
  };

  return (
    <div className="bg-primary text-textPrimary font-body min-h-screen border-t border-borderColor selection:bg-accentGold selection:text-black transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* THANH BỘ LỌC TRÊN CÙNG ĐẦY ĐỦ LOGO & GỢI Ý CHUẨN THẾ GIỚI DI ĐỘNG (Ảnh 1 & Ảnh 2) */}
        <ProductTopFilters
          search={search}
          setSearch={handleSearchChange}
          categories={categories}
          brands={brands}
          selectedCategoryName={selectedCategoryName}
          onSelectCategory={handleCategoryChange}
          selectedBrandNames={selectedBrandNames}
          onSelectBrands={handleBrandChange}
          priceRange={priceRange}
          setPriceRange={setPriceRange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          onClearAll={handleClearAll}
          totalProductsCount={sortedAndFiltered.length}
        />

        {/* LƯỚI SẢN PHẨM RỘNG RÃI */}
        <ProductGrid
          products={sortedAndFiltered}
          loading={loading}
          onAddToCart={handleAddToCart}
        />

        {/* SẢN PHẨM LIÊN QUAN KHI TÌM KIẾM */}
        {trimmedSearch && relatedSearchProducts.length > 0 && (
          <ProductRecommendationSection
            title="Sản phẩm liên quan"
            subtitle={
              sortedAndFiltered.length > 0
                ? "Các phụ kiện cùng danh mục hoặc thương hiệu bạn có thể thích"
                : `Chưa tìm thấy kết quả trực tiếp cho "${trimmedSearch}", gợi ý các sản phẩm nổi bật`
            }
            products={relatedSearchProducts}
            onAddToCart={handleAddToCart}
          />
        )}

        {/* SẢN PHẨM VỪA XEM GẦN ĐÂY */}
        {viewedProducts.length > 0 && (
          <ProductRecommendationSection
            title="Sản phẩm vừa xem gần đây"
            products={viewedProducts.slice(0, 4)}
            onClearHistory={handleClearViewed}
            onAddToCart={handleAddToCart}
          />
        )}
      </div>
      <AiChatBox />
    </div>
  );
}
