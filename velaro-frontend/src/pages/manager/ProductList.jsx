import { useEffect, useState } from "react";
import productService from "../../services/productService";
import api from "../../services/api";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Modal state ──
  const [showModal, setShowModal] = useState(false);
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

    api.get("/categories").then(res => setCategories(res.data)).catch(() => {});
    api.get("/brands").then(res => setBrands(res.data)).catch(() => {});
  }, []);

  const resetModal = () => {
    setShowModal(false);
    setFormError("");
    setForm({ productName: "", description: "", categoryId: "", brandId: "", status: "active" });
    setThumbnail(null);
    setThumbnailPreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
  };

  const handleSubmit = async () => {
    if (!form.productName || !form.categoryId || !form.brandId) {
      setFormError("Vui lòng điền đầy đủ thông tin bắt buộc.");
      return;
    }
    setSubmitting(true);
    setFormError("");
    try {
      // 1. Tạo product
      const res = await productService.create({
        ...form,
        categoryId: parseInt(form.categoryId),
        brandId: parseInt(form.brandId),
      });
      const newProduct = res.data;

      // 2. Upload thumbnail
      if (thumbnail) {
        const fd = new FormData();
        fd.append("file", thumbnail);
        fd.append("isThumbnail", "true");
        await api.post(`/products/${newProduct.productId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      // 3. Upload ảnh phụ (từng file)
      for (const file of galleryFiles) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("isThumbnail", "false");
        await api.post(`/products/${newProduct.productId}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      setProducts(prev => [...prev, newProduct]);
      resetModal();
    } catch (err) {
      setFormError("Tạo sản phẩm thất bại. Vui lòng thử lại.");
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
          onClick={() => setShowModal(true)}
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
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center py-4 text-gray-400">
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
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {p.status}
                  </span>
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
            <h2 className="text-xl font-bold mb-4">Thêm sản phẩm mới</h2>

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
                <label className="text-sm font-medium text-gray-700">Ảnh đại diện (thumbnail)</label>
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
                <label className="text-sm font-medium text-gray-700">Ảnh phụ (gallery, chọn nhiều)</label>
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
                {submitting ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}