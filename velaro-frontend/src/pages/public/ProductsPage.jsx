import { useEffect, useState } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import brandService from "../../services/brandService";
import ProductControls from "../../components/product/ProductControls";
import ProductGrid from "../../components/product/ProductGrid";
import AiAdvisorWidget from "../../components/ai/AiAdvisorWidget";
import AiChatBox from "../../components/ai/AiChatBox";
import { useLocation } from "react-router-dom";

export default function ProductsPage() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => location.state?.searchTerm || "");

  // --- BỘ LỌC ---
  const [selectedCategoryName, setSelectedCategoryName] = useState(() => {
    return location.state?.filterCategoryName ? location.state.filterCategoryName : null;
  });
  const [selectedBrandNames, setSelectedBrandNames] = useState(() => {
    return location.state?.filterBrandName ? [location.state.filterBrandName] : [];
  });
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });

  const [sortBy, setSortBy] = useState("latest");
  const [isSortOpen, setIsSortOpen] = useState(false);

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

  useEffect(() => {
    if (typeof location.state?.searchTerm === "string") {
      setSearch(location.state.searchTerm);
    }

    if (location.state?.filterBrandName) {
      setSelectedBrandNames([location.state.filterBrandName]);
    }

    if (location.state && "filterCategoryName" in location.state) {
      setSelectedCategoryName(location.state.filterCategoryName);
    }
  }, [location.state]);

  // --- LUỒNG TỰ ĐỘNG LỌC ---
  const filtered = products.filter((p) => {
    if (p.status !== "active") return false;

    // 1. Search
    const searchKey = search.toLowerCase().trim(); // Chuyển chữ thường và xóa khoảng trắng thừa

    const matchesName = p.productName?.toLowerCase().includes(searchKey);
    const matchesBrand = p.brandName?.toLowerCase().includes(searchKey);
    const matchesCategory = p.categoryName?.toLowerCase().includes(searchKey);
    if (!matchesName && !matchesBrand && !matchesCategory) return false;

    // 2. Danh mục
    if (selectedCategoryName && p.categoryName?.toLowerCase() !== selectedCategoryName.toLowerCase()) return false;

    // 3. Thương hiệu
    if (selectedBrandNames.length > 0 && !selectedBrandNames.includes(p.brandName)) return false;

    // 4. Khoảng giá
    const price = p.minPrice || p.price || 0;
    if (priceRange.min && Number(price) < Number(priceRange.min)) return false;
    if (priceRange.max && Number(price) > Number(priceRange.max)) return false;

    return true;
  });

  // --- CÁC HÀM XỬ LÝ ---
  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Thêm vào giỏ:", product.productId);
  };

  const handleClearAll = () => {
    setSelectedCategoryName(null);
    setSelectedBrandNames([]);
    setPriceRange({ min: "", max: "" });
    setSearch("");
  };

  const sortedAndFiltered = [...filtered].sort((a, b) => {
    const priceA = a.minPrice || a.price || 0;
    const priceB = b.minPrice || b.price || 0;

    if (sortBy === "priceAsc") {
      return priceA - priceB; // Giá tăng dần
    }
    if (sortBy === "priceDesc") {
      return priceB - priceA; // Giá giảm dần
    }
    return b.productId - a.productId;
  });

  // Log debug
  console.log("Debug Bộ Lọc:", {
    "Đang lọc Category chữ:": selectedCategoryName,
    "Mảng Brand chữ đang chọn:": selectedBrandNames,
    "Tổng số sản phẩm gốc:": products.length,
    "Số sản phẩm sau khi lọc:": filtered.length,
    "Cấu trúc 1 sản phẩm mẫu từ BE:": products[0]
  });

  return (
    <div className="bg-primary text-textPrimary font-body min-h-screen border-t border-borderColor">
      <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row">

        {/* SIDEBAR BÊN TRÁI */}
        <aside className="w-full md:w-[280px] lg:w-[320px] flex-shrink-0 border-r border-borderColor hidden md:block min-h-screen">
          <ProductControls
            search={search}
            setSearch={setSearch}
            categories={categories}
            brands={brands}
            selectedCategoryName={selectedCategoryName}
            setSelectedCategoryName={setSelectedCategoryName}
            selectedBrandNames={selectedBrandNames}
            setSelectedBrandNames={setSelectedBrandNames}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            onClearAll={handleClearAll}
          />
        </aside>

        {/* MAIN GRID BÊN PHẢI */}
        <main className="flex-1 px-6 md:px-12 py-10">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-luxury text-textPrimary mb-6 leading-tight tracking-normal">
                Tất cả Sản phẩm
              </h1>
              <div className="text-sm font-light text-textSecondary flex items-center gap-2">
                <span>Trang chủ</span>
                <span className="text-textSecondary/50">/</span>
                <span className="text-accentGold">Sản phẩm</span>
                {selectedCategoryName && (
                  <>
                    <span className="mx-2">/</span>
                    <span className="text-textPrimary bg-accentGold text-white px-2 py-0.5">{selectedCategoryName}</span>
                  </>
                )}
              </div>
            </div>

            {/* KHỐI SẮP XẾP ĐÃ ĐƯỢC NÂNG CẤP ĐỘNG */}
            <div className="relative flex items-center gap-3 text-[10px] tracking-widest uppercase font-semibold select-none">
              <span className="text-textSecondary/80">Sắp xếp theo:</span>

              <button
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-2 text-textPrimary hover:text-accentHover transition-colors uppercase min-w-[100px] text-left"
              >
                {sortBy === "latest" && "Mới nhất"}
                {sortBy === "priceAsc" && "Giá tăng dần"}
                {sortBy === "priceDesc" && "Giá giảm dần"}

                <svg
                  className={`w-3 h-3 text-textSecondary/50 transition-transform duration-300 ${isSortOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Menu thả xuống khi click */}
              {isSortOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-secondary border border-borderColor text-textPrimary z-50 shadow-xl animate-fadeIn">
                  <ul className="py-1 text-[10px] tracking-wider font-semibold">
                    <li
                      onClick={() => { setSortBy("latest"); setIsSortOpen(false); }}
                      className={`px-4 py-3 cursor-pointer hover:bg-tertiary hover:text-accentHover transition-colors ${sortBy === "latest" ? "text-accentGold bg-tertiary" : ""}`}
                    >
                      Mới nhất
                    </li>
                    <li
                      onClick={() => { setSortBy("priceAsc"); setIsSortOpen(false); }}
                      className={`px-4 py-3 cursor-pointer hover:bg-tertiary hover:text-accentHover transition-colors ${sortBy === "priceAsc" ? "text-accentGold bg-tertiary" : ""}`}
                    >
                      Giá tăng dần
                    </li>
                    <li
                      onClick={() => { setSortBy("priceDesc"); setIsSortOpen(false); }}
                      className={`px-4 py-3 cursor-pointer hover:bg-tertiary hover:text-accentHover transition-colors ${sortBy === "priceDesc" ? "text-accentGold bg-tertiary" : ""}`}
                    >
                      Giá giảm dần
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          <ProductGrid
            products={sortedAndFiltered}
            loading={loading}
            onAddToCart={handleAddToCart}
          />
        </main>
      </div>
      <AiChatBox />
    </div>
  );
}
