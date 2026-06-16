import { useEffect, useState } from "react";
import productService from "../../services/productService";
import api from "../../services/api";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
      await api.delete(`/products/images/${imageId}`);
      setExistingImages(prev => prev.filter(img => img.imageId !== imageId));
    } catch {
      alert("Xóa ảnh thất bại.");
    }
  };

  useEffect(() => {
    productService.getAll()
      .then(res => setProducts(res.data))
      .catch(() => setError("Không thể tải danh sách sản phẩm"))
      .finally(() => setLoading(false));

    api.get("/categories").then(res => setCategories(res.data)).catch(() => { });
    api.get("/brands").then(res => setBrands(res.data)).catch(() => { });
  }, []);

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

  const handleAddNew = () => {
    resetModal();
    setShowModal(true);
  };

  const handleEdit = async (product) => {
    const cat = categories.find(c => c.categoryName === product.categoryName);
    const brand = brands.find(b => b.brandName === product.brandName);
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
      const res = await api.get(`/products/${product.productId}/images/detail`);
      setExistingImages(res.data);
    } catch {
      setExistingImages([]);
    }

    // Load biến thể hiện tại
    try {
      const vRes = await api.get(`/products/${product.productId}/variants`);
      if (vRes.data && vRes.data.length > 0) {
        setVariants(vRes.data);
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
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p.productId !== id));
    } catch {
      alert("Xóa sản phẩm thất bại. Sản phẩm có thể đang có ảnh/biến thể liên kết.");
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
        await api.put(`/products/${editingId}`, payload);
      } else {
        const res = await productService.create(payload);
        currentProductId = res.data.productId;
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
          await api.put(`/products/variants/${v.variantId}`, varPayload);
        } else {
          await api.post("/products/variants", varPayload);
        }
      }

      for (const id of deletedVariants) {
        await api.delete(`/products/variants/${id}`);
      }

      // Upload thumbnail mới
      if (thumbnail) {
        const fd = new FormData();
        fd.append("file", thumbnail);
        fd.append("isThumbnail", "true");
        await api.post(`/products/${currentProductId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      // Upload ảnh phụ mới
      for (const file of galleryFiles) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("isThumbnail", "false");
        await api.post(`/products/${currentProductId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      const freshProducts = await productService.getAll();
      setProducts(freshProducts.data);

      resetModal();
    } catch (err) {
      setFormError(editingId ? "Cập nhật sản phẩm thất bại." : "Tạo sản phẩm thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Quản lý sản phẩm</h1>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Thêm sản phẩm
        </button>
      </div>

      <table className="w-full border text-sm text-black bg-white">
        <thead className="bg-gray-200">
          <tr>
            <th className="border px-3 py-2 text-left">ID</th>
            <th className="border px-3 py-2 text-left">Tên sản phẩm</th>
            <th className="border px-3 py-2 text-left">Danh mục</th>
            <th className="border px-3 py-2 text-left">Thương hiệu</th>
            <th className="border px-3 py-2 text-left">Trạng thái</th>
            <th className="border px-3 py-2 text-left">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-4 text-gray-400">
                Chưa có sản phẩm nào
              </td>
            </tr>
          ) : (
            products.map(p => (
              <tr key={p.productId} className="hover:bg-gray-50">
                <td className="border px-3 py-2">{p.productId}</td>
                <td className="border px-3 py-2">{p.productName}</td>
                <td className="border px-3 py-2">{p.categoryName}</td>
                <td className="border px-3 py-2">{p.brandName}</td>
                <td className="border px-3 py-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="border px-3 py-2">
                  <button onClick={() => handleEdit(p)} className="text-blue-600 hover:underline mr-3">
                    Sửa
                  </button>
                  <button onClick={() => handleDelete(p.productId)} className="text-red-600 hover:underline">
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ── MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">{editingId ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
              <button onClick={resetModal} className="text-gray-500 hover:text-red-500 text-2xl leading-none" title="Hủy">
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
                          <span className="absolute top-1 left-1 bg-blue-500 text-white text-[10px] px-1 rounded">
                            Đại diện
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteExistingImage(img.imageId)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center"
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
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
                className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50"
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