import { useEffect, useState } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import brandService from "../../services/brandService";
import { toast } from "react-toastify";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import ProductFormModal from "../../components/manager/ProductFormModal";

export default function ProductList({ isActive }) {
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

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-textPrimary">Quản lý sản phẩm</h1>
        <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
          Tổng số: <span className="text-textPrimary font-medium">{filteredProducts.length}</span> sản phẩm
        </div>
        <button
          onClick={handleAddNew}
          className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {/* Ô tìm kiếm */}
      <div className="mb-4">
        <div className="relative max-w-sm">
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
            className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
        <table className="w-full table-fixed text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-14 px-4 py-3 text-left font-medium">ID</th>
              <th className="w-[35%] px-4 py-3 text-left font-medium">Tên sản phẩm</th>
              <th className="w-[18%] px-4 py-3 text-left font-medium">Danh mục</th>
              <th className="w-[18%] px-4 py-3 text-left font-medium">Thương hiệu</th>
              <th className="w-[14%] px-4 py-3 text-left font-medium">Trạng thái</th>
              <th className="w-[12%] px-4 py-3 text-center font-medium">Hành động</th>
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
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>{p.productId}</td>
                  <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{p.productName}</td>
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>{p.categoryName}</td>
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>{p.brandName}</td>
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                    <span className={`px-3 py-1 rounded-md border text-xs font-medium ${p.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {p.status === 'active' ? 'Còn hàng' : 'Hết hàng'}
                    </span>
                  </td>
                  <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <div className="flex min-h-[24px] items-center justify-center gap-2">
                      <button onClick={() => handleEdit(p)}
                        className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button onClick={() => handleDelete(p.productId)}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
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
      <div className="flex justify-end p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trang trước
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trang sau
          </button>
        </div>
      </div>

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