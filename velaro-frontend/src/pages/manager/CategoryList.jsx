import { useEffect, useState } from "react";
import categoryService from "../../services/categoryService";
import { toast } from "react-toastify";

export default function CategoryList({ isActive }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ categoryName: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (isActive !== false) {
      fetchCategories();
    }
  }, [isActive]);

  useEffect(() => {
  setCurrentPage(1);
}, [searchTerm]);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const categories = await categoryService.getAll();
      setCategories(categories);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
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
        await categoryService.update(editItem.categoryId, form);
      } else {
        await categoryService.create(form);
      }
      setShowModal(false);
      fetchCategories();
    } catch {
      toast.error("Thao tác thất bại. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa danh mục này?")) return;
    try {
      await categoryService.delete(id);
      fetchCategories();
    } catch {
      toast.error("Xóa danh mục thất bại. Vui lòng thử lại.");
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;

  const filteredCategories = categories.filter((c) =>
    (c.categoryName || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(
    filteredCategories.length / itemsPerPage
  );

  const currentCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-textPrimary">Quản lý danh mục</h1>
        <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
          Tổng số: <span className="text-textPrimary font-medium">{filteredCategories.length}</span> danh mục
        </div>
        <button
          onClick={openCreate}
          className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
        >
          + Thêm danh mục
        </button>
      </div>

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
            placeholder="Tìm theo tên danh mục..."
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
              <th className="w-16 px-4 py-3 text-left font-medium">ID</th>
              <th className="w-1/4 px-4 py-3 text-left font-medium">Tên danh mục</th>
              <th className="px-4 py-3 text-left font-medium">Mô tả</th>
              <th className="w-24 px-4 py-3 text-center font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {currentCategories.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-textSecondary">
                  Chưa có danh mục nào
                </td>
              </tr>
            ) : (
              currentCategories.map(c => (
                <tr key={c.categoryId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-4 py-1 align-middle leading-none ${rowHeightClass}`}>{c.categoryId}</td>
                  <td className={`px-4 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{c.categoryName}</td>
                  <td className={`px-4 py-1 align-middle text-textSecondary text-xs sm:text-sm whitespace-normal overflow-hidden ${rowHeightClass}`}>
                    <div className="truncate" title={c.description}>
                      {c.description || "—"}
                    </div>
                  </td>
                  <td className={`px-4 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button
                        onClick={() => handleDelete(c.categoryId)}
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-primary/80 flex items-center justify-center z-50">
          <div className="bg-secondary border border-borderColor rounded-xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-textPrimary">
                {editItem ? "Sửa danh mục" : "Thêm danh mục mới"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-textMuted hover:text-textPrimary transition-colors text-2xl font-light">&times;</button>
            </div>

            {formError && <p className="text-red-500 text-sm mb-4">{formError}</p>}

            <div className="flex flex-col gap-5 mb-8">
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-2">Tên danh mục *</label>
                <input
                  className="w-full bg-transparent border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-gray-500 transition-colors"
                  value={form.categoryName}
                  onChange={e => setForm(prev => ({ ...prev, categoryName: e.target.value }))}
                  placeholder="Nhập tên danh mục"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-2">Mô tả</label>
                <textarea
                  className="w-full bg-transparent border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-gray-500 transition-colors"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Nhập mô tả danh mục"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 bg-transparent border border-borderColor text-textSecondary rounded-lg hover:bg-tertiary hover:text-textPrimary transition-colors font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-5 py-2.5 bg-textPrimary text-primary rounded-lg hover:opacity-80 transition-colors font-medium disabled:opacity-50"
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