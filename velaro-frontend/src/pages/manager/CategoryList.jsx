import { useEffect, useState } from "react";
import api from "../../services/api";

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ categoryName: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = () => {
    setLoading(true);
    api.get("/categories")
      .then(res => setCategories(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ categoryName: "", description: "" });
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditItem(cat);
    setForm({ categoryName: cat.categoryName, description: cat.description || "" });
    setFormError("");
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!form.categoryName) {
      setFormError("Vui lòng nhập tên danh mục.");
      return;
    }
    setSubmitting(true);
    try {
      if (editItem) {
        await api.put(`/categories/${editItem.categoryId}`, form);
      } else {
        await api.post("/categories", form);
      }
      setShowModal(false);
      fetchCategories();
    } catch {
      setFormError("Thao tác thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa danh mục này?")) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch {
      alert("Xóa thất bại!");
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Quản lý danh mục</h1>
        <button
          onClick={openCreate}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Thêm danh mục
        </button>
      </div>

      <table className="w-full border text-sm text-black bg-white">
        <thead className="bg-gray-200">
          <tr>
            <th className="border px-3 py-2 text-left">ID</th>
            <th className="border px-3 py-2 text-left">Tên danh mục</th>
            <th className="border px-3 py-2 text-left">Mô tả</th>
            <th className="border px-3 py-2 text-center">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan={4} className="text-center py-4 text-gray-400">
                Chưa có danh mục nào
              </td>
            </tr>
          ) : (
            categories.map(c => (
              <tr key={c.categoryId} className="hover:bg-gray-50">
                <td className="border px-3 py-2">{c.categoryId}</td>
                <td className="border px-3 py-2 font-medium">{c.categoryName}</td>
                <td className="border px-3 py-2 text-gray-500">{c.description}</td>
                <td className="border px-3 py-2 text-center">
                  <button
                    onClick={() => openEdit(c)}
                    className="text-blue-600 hover:underline text-xs mr-3"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(c.categoryId)}
                    className="text-red-500 hover:underline text-xs"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editItem ? "Sửa danh mục" : "Thêm danh mục mới"}
            </h2>

            {formError && <p className="text-red-500 text-sm mb-3">{formError}</p>}

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Tên danh mục *</label>
                <input
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  value={form.categoryName}
                  onChange={e => setForm(prev => ({ ...prev, categoryName: e.target.value }))}
                  placeholder="Nhập tên danh mục"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  className="w-full border rounded px-3 py-2 mt-1 text-sm"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Nhập mô tả danh mục"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowModal(false)}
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