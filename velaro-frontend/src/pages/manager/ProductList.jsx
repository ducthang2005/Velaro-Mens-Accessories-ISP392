import { useEffect, useState } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import brandService from "../../services/brandService";
import { toast } from "react-toastify";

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

    // Load ảnh hiện tại
    try {
      const images = await productService.getImages(product.productId);
      setExistingImages(images);
    } catch {
      setExistingImages([]);
    }

    // Load biến thể hiện tại
    try {
      const variants = await productService.getVariants(product.productId);
      if (variants && variants.length > 0) {
        setVariants(variants);
      } else {
        setVariants([{ sku: "", size: "", color: "", price: "", status: "active" }]);
      }
    } catch {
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

      for (const v of variants) {
        if (!v.price) continue;
        if (parseFloat(v.price) <= 0) {
          setFormError("Giá sản phẩm phải là số dương.");
          setSubmitting(false);
          return;
        }
        const varPayload = {
          productId: currentProductId,
          sku: v.sku || null,
          size: v.size || null,
          color: v.color || null,
          price: parseFloat(v.price),
          status: v.status || "active",
        };
        if (v.variantId) {
          await productService.updateVariant(
            v.variantId,
            varPayload
          );
        } else {
          await productService.createVariant(
            varPayload
          );
        }
      }

      for (const id of deletedVariants) {
        await productService.deleteVariant(id);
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

  if (loading) return <div className="p-6">Đang tải...</div>;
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
                        title="Xóa khách hàng"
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
      {showModal && (
        <div className="fixed inset-0 bg-primary/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">{editingId ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
              <button onClick={resetModal} className="text-textMuted hover:text-red-500 text-2xl leading-none" title="Hủy">
                &times;
              </button>
            </div>

            {formError && <p className="text-red-500 text-sm mb-3">{formError}</p>}

            <div className="flex flex-col gap-3">
              {/* Tên */}
              <div>
                <label className="text-sm font-medium text-gray-700">Tên sản phẩm *</label>
                <input
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.productName}
                  onChange={e => setForm(prev => ({ ...prev, productName: e.target.value }))}
                  placeholder="Nhập tên sản phẩm"
                />
              </div>

              {/* Mô tả */}
              <div>
                <label className="text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Nhập mô tả sản phẩm"
                />
              </div>

              {/* Danh mục */}
              <div>
                <label className="text-sm font-medium text-gray-700">Danh mục *</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.categoryId}
                  onChange={e => setForm(prev => ({ ...prev, categoryId: e.target.value }))}
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => (
                    <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
                  ))}
                </select>
              </div>

              {/* Thương hiệu */}
              <div>
                <label className="text-sm font-medium text-gray-700">Thương hiệu *</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.brandId}
                  onChange={e => setForm(prev => ({ ...prev, brandId: e.target.value }))}
                >
                  <option value="">-- Chọn thương hiệu --</option>
                  {brands.map(b => (
                    <option key={b.brandId} value={b.brandId}>{b.brandName}</option>
                  ))}
                </select>
              </div>

              {/* Trạng thái */}
              <div>
                <label className="text-sm font-medium text-gray-700">Trạng thái</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.status}
                  onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {/* ── Ảnh hiện tại (chỉ khi sửa) ── */}
              {editingId && existingImages.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Ảnh hiện tại ({existingImages.length} ảnh)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {existingImages.map(img => (
                      <div key={img.imageId} className="relative group">
                        <img
                          src={img.imageUrl}
                          alt="product"
                          className="w-full h-24 object-cover rounded border"
                          onError={e => { e.target.src = "https://via.placeholder.com/100x100?text=No+Image"; }}
                        />
                        {img.isThumbnail && (
                          <span className="absolute top-1 left-1 bg-blue-500 text-textPrimary text-[10px] px-1 rounded">
                            Đại diện
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteExistingImage(img.imageId)}
                          className="absolute top-1 right-1 bg-red-500 text-textPrimary rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Xóa ảnh"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Ảnh đại diện mới ── */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  {editingId ? "Thay ảnh đại diện mới" : "Ảnh đại diện (thumbnail)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                />
                {thumbnailPreview && (
                  <div className="relative mt-2 inline-block w-full">
                    <img src={thumbnailPreview} alt="thumbnail preview" className="w-full h-40 object-cover rounded" />
                    <button
                      type="button"
                      onClick={() => { setThumbnail(null); setThumbnailPreview(null); }}
                      className="absolute top-2 right-2 bg-red-500 text-textPrimary rounded-full w-6 h-6 text-xs flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {/* ── Ảnh phụ mới ── */}
              <div>
                <label className="text-sm font-medium text-gray-700">
                  {editingId ? "Thêm ảnh phụ mới" : "Ảnh phụ (gallery, chọn nhiều)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryChange}
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                />
                {galleryPreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {galleryPreviews.map((src, i) => (
                      <div key={i} className="relative group">
                        <img src={src} alt={`gallery-${i}`} className="w-full h-24 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => removeNewGallery(i)}
                          className="absolute top-1 right-1 bg-red-500 text-textPrimary rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Biến thể ── */}
              <div>
                <label className="text-sm font-medium text-gray-700">Biến thể (size, màu, giá) *</label>
                <div className="flex flex-col gap-2 mt-1">
                  {variants.map((v, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2 items-center border rounded p-2">
                      <input className="border rounded px-2 py-1 text-xs text-black" placeholder="SKU"
                        value={v.sku} onChange={e => updateVariant(i, "sku", e.target.value)} />
                      <input className="border rounded px-2 py-1 text-xs text-black" placeholder="Size"
                        value={v.size} onChange={e => updateVariant(i, "size", e.target.value)} />
                      <input className="border rounded px-2 py-1 text-xs text-black" placeholder="Màu"
                        value={v.color} onChange={e => updateVariant(i, "color", e.target.value)} />
                      <input className="border rounded px-2 py-1 text-xs text-black" type="number" min="0" placeholder="Giá"
                        value={v.price} onChange={e => updateVariant(i, "price", e.target.value)} onKeyDown={e => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }} />
                      <button type="button" onClick={() => removeVariantRow(i)}
                        className="text-red-500 text-xs hover:underline flex justify-center">Xóa</button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addVariantRow}
                  className="mt-2 text-xs text-blue-600 hover:underline">
                  + Thêm biến thể
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={resetModal}
                className="px-4 py-2 rounded border text-sm hover:bg-gray-100 text-black font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded bg-blue-600 text-textPrimary text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Đang lưu..." : (editingId ? "Cập nhật" : "Lưu")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}