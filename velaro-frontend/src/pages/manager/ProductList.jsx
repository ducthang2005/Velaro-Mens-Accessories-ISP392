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

  // ── Variant state ──
  const [variants, setVariants] = useState([
    { sku: "", size: "", color: "", price: "", weight: "", status: "active" }
  ]);

  const addVariantRow = () => {
    setVariants(prev => [...prev, { sku: "", size: "", color: "", price: "", weight: "", status: "active" }]);
  };

  const removeVariantRow = (index) => {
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
    setGalleryFiles(files);
    setGalleryPreviews(files.map(f => URL.createObjectURL(f)));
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
    setVariants([{ sku: "", size: "", color: "", price: "", weight: "", status: "active" }]);
  };

  const handleAddNew = () => {
    resetModal();
    setShowModal(true);
  };

  const handleEdit = (product) => {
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
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p.productId !== id));
    } catch (err) {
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
        // ── Cập nhật sản phẩm ──
        const res = await api.put(`/products/${editingId}`, payload);
      } else {
        // ── Tạo sản phẩm mới ──
        const res = await productService.create(payload);
        currentProductId = res.data.productId;

        // Tạo variant chỉ cho sản phẩm mới
        for (const v of variants) {
          if (!v.price) continue;
          await api.post("/products/variants", {
            productId: currentProductId,
            sku: v.sku || null,
            size: v.size || null,
            color: v.color || null,
            price: parseFloat(v.price),
            weight: v.weight ? parseFloat(v.weight) : null,
            status: v.status,
          });
        }
      }

      // Upload thumbnail
      if (thumbnail) {
        const fd = new FormData();
        fd.append("file", thumbnail);
        fd.append("isThumbnail", "true");
        await api.post(`/products/${currentProductId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      // Upload ảnh phụ
      for (const file of galleryFiles) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("isThumbnail", "false");
        await api.post(`/products/${currentProductId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      // Tải lại danh sách sau khi thêm/sửa để cập nhật ảnh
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

      <table className="w-full border text-sm">
        <thead className="bg-gray-100">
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
                  <span className={`px-2 py-1 rounded text-xs font-medium ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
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
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingId ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>

            {formError && <p className="text-red-500 text-sm mb-3">{formError}</p>}

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Tên sản phẩm *</label>
                <input
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  value={form.productName}
                  onChange={e => setForm(prev => ({ ...prev, productName: e.target.value }))}
                  placeholder="Nhập tên sản phẩm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Nhập mô tả sản phẩm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Danh mục *</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  value={form.categoryId}
                  onChange={e => setForm(prev => ({ ...prev, categoryId: e.target.value }))}
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => (
                    <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Thương hiệu *</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  value={form.brandId}
                  onChange={e => setForm(prev => ({ ...prev, brandId: e.target.value }))}
                >
                  <option value="">-- Chọn thương hiệu --</option>
                  {brands.map(b => (
                    <option key={b.brandId} value={b.brandId}>{b.brandName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Trạng thái</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  value={form.status}
                  onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

                  {/* ── Ảnh đại diện ── */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Ảnh đại diện (thumbnail mới)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="w-full border rounded px-3 py-2 mt-1 text-sm"
                    />
                    {thumbnailPreview && (
                      <img src={thumbnailPreview} alt="thumbnail" className="mt-2 w-full h-40 object-cover rounded" />
                    )}
                  </div>

                  {/* ── Ảnh phụ ── */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Ảnh phụ (gallery mới, chọn nhiều)</label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryChange}
                      className="w-full border rounded px-3 py-2 mt-1 text-sm"
                    />
                    {galleryPreviews.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {galleryPreviews.map((src, i) => (
                          <img key={i} src={src} alt={`gallery-${i}`} className="w-full h-24 object-cover rounded" />
                        ))}
                      </div>
                    )}
                  </div>

              {!editingId && (
                <>
                  {/* ── Biến thể (Size/Màu/Giá) ── */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Biến thể (size, màu, giá) *</label>
                    <div className="flex flex-col gap-2 mt-1">
                      {variants.map((v, i) => (
                        <div key={i} className="grid grid-cols-6 gap-2 items-center border rounded p-2">
                          <input className="border rounded px-2 py-1 text-xs" placeholder="SKU"
                            value={v.sku} onChange={e => updateVariant(i, "sku", e.target.value)} />
                          <input className="border rounded px-2 py-1 text-xs" placeholder="Size"
                            value={v.size} onChange={e => updateVariant(i, "size", e.target.value)} />
                          <input className="border rounded px-2 py-1 text-xs" placeholder="Màu"
                            value={v.color} onChange={e => updateVariant(i, "color", e.target.value)} />
                          <input className="border rounded px-2 py-1 text-xs" type="number" placeholder="Giá"
                            value={v.price} onChange={e => updateVariant(i, "price", e.target.value)} />
                          <input className="border rounded px-2 py-1 text-xs" type="number" placeholder="Cân nặng"
                            value={v.weight} onChange={e => updateVariant(i, "weight", e.target.value)} />
                          <button type="button" onClick={() => removeVariantRow(i)}
                            className="text-red-500 text-xs hover:underline">Xóa</button>
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={addVariantRow}
                      className="mt-2 text-xs text-blue-600 hover:underline">
                      + Thêm biến thể
                    </button>
                  </div>
                </>
              )}

              {editingId && (
                <p className="text-xs text-gray-400 italic">
                  * Tải lên ảnh mới sẽ ghi đè hoặc bổ sung vào sản phẩm. Biến thể sẽ được chỉnh sửa ở mục riêng.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={resetModal}
                className="px-4 py-2 rounded border text-sm hover:bg-gray-100"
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