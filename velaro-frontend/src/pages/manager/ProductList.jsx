import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import brandService from "../../services/brandService";
import { toast } from "react-toastify";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import ProductFormModal from "../../components/manager/ProductFormModal";
import ManagerPagination from "../../components/manager/ManagerPagination";

export default function ProductList({ isActive }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;
  const [searchTerm, setSearchTerm] = useState("");

  // ── Modal state ──
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ productName: "", description: "", categoryId: "", brandId: "", status: "active" });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // ── Image state ──
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  // ── Existing images (khi chỉnh sửa) ──
  const [existingImages, setExistingImages] = useState([]); // [{imageId, imageUrl, isThumbnail}]

  // ── Variant state ──
  const [variants, setVariants] = useState([
    { sku: "", size: "", color: "", price: "", status: "active" }
  ]);
  const [deletedVariants, setDeletedVariants] = useState([]);

  const addVariantRow = () => {
    setVariants(prev => [...prev, { sku: "", size: "", color: "", price: "", status: "active" }]);
  };

  const removeVariantRow = (index) => {
    const v = variants[index];
    if (v.variantId) {
      setDeletedVariants(prev => [...prev, v.variantId]);
    }
    setVariants(prev => prev.filter((_, i) => i !== index));
  };

  const updateVariant = (index, field, value) => {
    setVariants(prev => prev.map((v, i) => i === index ? { ...v, [field]: value } : v));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    setGalleryFiles(prev => [...prev, ...files]);
    setGalleryPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };

  const removeNewGallery = (index) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingImage = async (imageId) => {
    if (!window.confirm("Bạn có chắc muốn xóa ảnh này?")) return;
    try {
      await productService.deleteImage(imageId);
      setExistingImages(prev => prev.filter(img => img.imageId !== imageId));
    } catch {
      toast.error("Xóa ảnh thất bại.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const productsData = await productService.getAll();
        setProducts(productsData);
      } catch (error) {
        setError("Không thể tải dữ liệu");
        console.error(error);
      } finally {
        setLoading(false);
      }
      
      // Load categories and brands in background
      if (categories.length === 0 || brands.length === 0) {
          try {
              const [cats, brnds] = await Promise.all([
                  categoryService.getAll(),
                  brandService.getAll()
              ]);
              setCategories(cats);
              setBrands(brnds);
          } catch(err) {
              console.error("Failed to fetch dependencies in background:", err);
          }
      }
    };

    if (isActive !== false) {
      fetchData();
    }
  }, [isActive]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const resetModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormError("");
    setForm({ productName: "", description: "", categoryId: "", brandId: "", status: "active" });
    setThumbnail(null);
    setThumbnailPreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setExistingImages([]);
    setVariants([{ sku: "", size: "", color: "", price: "", status: "active" }]);
    setDeletedVariants([]);
  };

  const loadDependenciesIfNeeded = async () => {
      if (categories.length === 0 || brands.length === 0) {
          toast.info("Đang tải dữ liệu danh mục & thương hiệu...", { autoClose: 1000 });
          try {
              const [cats, brnds] = await Promise.all([
                  categoryService.getAll(),
                  brandService.getAll()
              ]);
              setCategories(cats);
              setBrands(brnds);
          } catch(err) {
              toast.error("Lỗi tải danh mục/thương hiệu");
          }
      }
  };

  const handleAddNew = async () => {
    await loadDependenciesIfNeeded();
    resetModal();
    setShowModal(true);
  };

  useEffect(() => {
    if (isActive === false) return;
    if (searchParams.get("action") !== "create") return;

    const openFromQuery = async () => {
      await loadDependenciesIfNeeded();
      resetModal();
      setShowModal(true);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("action");
      setSearchParams(nextParams, { replace: true });
    };
    void openFromQuery();
  }, [isActive, searchParams, setSearchParams]);

  const handleEdit = async (product) => {
    await loadDependenciesIfNeeded();
    
    // Ensure we use the latest state directly for categories/brands if it was just loaded
    const currentCats = categories.length > 0 ? categories : await categoryService.getAll();
    const currentBrands = brands.length > 0 ? brands : await brandService.getAll();
    
    const cat = currentCats.find(c => c.categoryName === product.categoryName);
    const brand = currentBrands.find(b => b.brandName === product.brandName);
    setEditingId(product.productId);
    setForm({
      productName: product.productName,
      description: product.description || "",
      categoryId: cat ? cat.categoryId : "",
      brandId: brand ? brand.brandId : "",
      status: product.status,
    });
    setFormError("");
    setThumbnail(null);
    setThumbnailPreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);

    // Load ảnh và biến thể hiện tại song song
    const [imagesResult, variantsResult] = await Promise.allSettled([
      productService.getImages(product.productId),
      productService.getVariants(product.productId),
    ]);

    setExistingImages(imagesResult.status === "fulfilled" ? imagesResult.value : []);

    const loadedVariants =
      variantsResult.status === "fulfilled" ? variantsResult.value : null;
    if (loadedVariants && loadedVariants.length > 0) {
      setVariants(loadedVariants);
    } else {
      setVariants([{ sku: "", size: "", color: "", price: "", status: "active" }]);
    }

    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;

    try {
      await productService.delete(id);
      setProducts((prev) =>
        prev.filter((p) => p.productId !== id)
      );
    } catch {
      alert(
        "Xóa sản phẩm thất bại. Sản phẩm có thể đang có ảnh/biến thể liên kết."
      );
    }
  };

  const handleSubmit = async () => {
    if (!form.productName || !form.categoryId || !form.brandId) {
      setFormError("Vui lòng điền đầy đủ thông tin bắt buộc.");
      return;
    }

    const activeVariants = variants.filter((v) => v.price !== "" && v.price !== null && v.price !== undefined);
    for (const v of activeVariants) {
      if (parseFloat(v.price) <= 0 || Number.isNaN(parseFloat(v.price))) {
        setFormError("Giá sản phẩm phải là số dương.");
        return;
      }
    }

    setSubmitting(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        categoryId: parseInt(form.categoryId),
        brandId: parseInt(form.brandId),
      };

      let currentProductId = editingId;
      if (editingId) {
        await productService.update(editingId, payload);
      } else {
        const result = await productService.create(payload);
        currentProductId = result.productId;
      }

      const variantPromises = [
        ...activeVariants.map((v) => {
          const varPayload = {
            productId: currentProductId,
            sku: v.sku || null,
            size: v.size || null,
            color: v.color || null,
            price: parseFloat(v.price),
            status: v.status || "active",
          };
          return v.variantId
            ? productService.updateVariant(v.variantId, varPayload)
            : productService.createVariant(varPayload);
        }),
        ...deletedVariants.map((id) => productService.deleteVariant(id)),
      ];

      if (variantPromises.length > 0) {
        await Promise.all(variantPromises);
      }

      // Upload thumbnail mới
      if (thumbnail) {
        const fd = new FormData();
        fd.append("file", thumbnail);
        fd.append("isThumbnail", "true");

        await productService.uploadImage(currentProductId, fd);
      }

      // Upload ảnh phụ mới
      for (const file of galleryFiles) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("isThumbnail", "false");

        await productService.uploadImage(currentProductId, fd);
      }

      const freshProducts = await productService.getAll();
      setProducts(freshProducts);

      resetModal();
    } catch (err) {
      setFormError(editingId ? "Cập nhật sản phẩm thất bại." : "Tạo sản phẩm thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <TablePageSkeleton title="Quản lý Sản phẩm" />;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  const filteredProducts = products.filter((p) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (p.productName || "").toLowerCase().includes(term) ||
      (p.categoryName || "").toLowerCase().includes(term) ||
      (p.brandName || "").toLowerCase().includes(term)
    );
  });

  const currentProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý sản phẩm</h1>
          <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
            Tổng số: <span className="text-textPrimary font-semibold">{filteredProducts.length}</span> sản phẩm
          </span>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {/* Ô tìm kiếm */}
      <div className="mb-4">
        <div className="relative w-full sm:max-w-sm">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"
            />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên, danh mục, thương hiệu..."
            className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="md:hidden space-y-3">
        {currentProducts.length === 0 ? (
          <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
            {searchTerm ? "Không tìm thấy sản phẩm phù hợp" : "Chưa có sản phẩm nào"}
          </div>
        ) : (
          currentProducts.map((p) => (
            <div
              key={p.productId}
              className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-textMuted tabular-nums">#{p.productId}</span>
                  <h3 className="text-sm font-bold text-textPrimary leading-snug">{p.productName}</h3>
                </div>
                <span className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${p.status === 'active' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30' : 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30'}`}>
                  {p.status === 'active' ? 'Còn hàng' : 'Hết hàng'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="min-w-0">
                  <p className="text-[11px] text-textMuted">Danh mục</p>
                  <p className="font-medium text-textPrimary truncate">{p.categoryName || "—"}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-textMuted">Thương hiệu</p>
                  <p className="font-medium text-textPrimary truncate">{p.brandName || "—"}</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-borderColor/60 pt-2">
                <button
                  type="button"
                  onClick={() => handleEdit(p)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-600/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.productId)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop & Tablet Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
        <table className="w-full min-w-[760px] text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-14 px-4 py-3 text-left font-semibold whitespace-nowrap">ID</th>
              <th className="px-4 py-3 text-left font-semibold">Tên sản phẩm</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Danh mục</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Thương hiệu</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Trạng thái</th>
              <th className="w-24 px-4 py-3 text-center font-semibold whitespace-nowrap">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-textSecondary">
                  {searchTerm ? "Không tìm thấy sản phẩm phù hợp" : "Chưa có sản phẩm nào"}
                </td>
              </tr>
            ) : (
              currentProducts.map(p => (
                <tr key={p.productId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-4 py-2 align-middle whitespace-nowrap tabular-nums ${rowHeightClass}`}>{p.productId}</td>
                  <td className={`px-4 py-2 align-middle font-medium text-textPrimary max-w-[260px] truncate ${rowHeightClass}`} title={p.productName}>{p.productName}</td>
                  <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>{p.categoryName}</td>
                  <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>{p.brandName}</td>
                  <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                    <span className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${p.status === 'active' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30' : 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30'}`}>
                      {p.status === 'active' ? 'Còn hàng' : 'Hết hàng'}
                    </span>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <div className="flex min-h-[24px] items-center justify-center gap-2">
                      <button onClick={() => handleEdit(p)}
                        className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button onClick={() => handleDelete(p.productId)}
                        className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                        title="Xóa sản phẩm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ManagerPagination
        currentPage={currentPage}
        totalItems={filteredProducts.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        itemLabel="sản phẩm"
      />

      {/* ── MODAL ── */}
      <ProductFormModal
        isOpen={showModal}
        editingId={editingId}
        form={form}
        setForm={setForm}
        formError={formError}
        categories={categories}
        brands={brands}
        existingImages={existingImages}
        thumbnailPreview={thumbnailPreview}
        galleryPreviews={galleryPreviews}
        variants={variants}
        submitting={submitting}
        onClose={resetModal}
        onSubmit={handleSubmit}
        onDeleteExistingImage={handleDeleteExistingImage}
        onThumbnailChange={handleThumbnailChange}
        onClearThumbnail={() => {
          setThumbnail(null);
          setThumbnailPreview(null);
        }}
        onGalleryChange={handleGalleryChange}
        onRemoveNewGallery={removeNewGallery}
        onUpdateVariant={updateVariant}
        onAddVariantRow={addVariantRow}
        onRemoveVariantRow={removeVariantRow}
      />
    </div>
  );
}