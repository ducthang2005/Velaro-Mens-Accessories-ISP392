import { useEffect, useState } from "react";
import categoryService from "../../services/categoryService";
import { toast } from "react-toastify";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import CategoryFormModal from "../../components/manager/CategoryFormModal";
import ManagerPagination from "../../components/manager/ManagerPagination";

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
    if (!form.categoryName.trim()) {
      setFormError("Vui lòng nhập tên danh mục.");
      return;
    }
    setSubmitting(true);
    try {
      if (editItem) {
        await categoryService.update(editItem.categoryId, form);
        toast.success("Cập nhật danh mục thành công!");
      } else {
        await categoryService.create(form);
        toast.success("Thêm danh mục thành công!");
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
      toast.success("Đã xóa danh mục.");
      fetchCategories();
    } catch {
      toast.error("Xóa danh mục thất bại. Vui lòng thử lại.");
    }
  };

  if (loading) return <TablePageSkeleton title="Quản lý Danh mục" />;

  const filteredCategories = categories.filter((c) =>
    (c.categoryName || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const currentCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý danh mục</h1>
          <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
            Tổng số: <span className="text-textPrimary font-semibold">{filteredCategories.length}</span> danh mục
          </span>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
        >
          + Thêm danh mục
        </button>
      </div>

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
            placeholder="Tìm theo tên danh mục..."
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
        {currentCategories.length === 0 ? (
          <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
            Chưa có danh mục nào
          </div>
        ) : (
          currentCategories.map((c) => (
            <div
              key={c.categoryId}
              className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-textPrimary">{c.categoryName}</h3>
                <span className="shrink-0 text-xs text-textMuted tabular-nums">#{c.categoryId}</span>
              </div>
              <p className="text-xs text-textSecondary line-clamp-2">
                {c.description || "Chưa có mô tả"}
              </p>
              <div className="flex items-center justify-end gap-2 border-t border-borderColor/60 pt-2">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="inline-flex h-8 items-center rounded-lg border border-blue-600/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                >
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.categoryId)}
                  className="inline-flex h-8 items-center rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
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
        <table className="w-full min-w-[640px] text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-16 px-4 py-3 text-left font-semibold whitespace-nowrap">ID</th>
              <th className="w-1/4 px-4 py-3 text-left font-semibold whitespace-nowrap">Tên danh mục</th>
              <th className="px-4 py-3 text-left font-semibold">Mô tả</th>
              <th className="w-24 px-4 py-3 text-center font-semibold whitespace-nowrap">Thao tác</th>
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
                  <td className={`px-4 py-2 align-middle whitespace-nowrap tabular-nums ${rowHeightClass}`}>{c.categoryId}</td>
                  <td className={`px-4 py-2 align-middle font-medium text-textPrimary whitespace-nowrap ${rowHeightClass}`}>{c.categoryName}</td>
                  <td className={`px-4 py-2 align-middle text-textSecondary text-xs sm:text-sm max-w-[320px] ${rowHeightClass}`}>
                    <div className="truncate" title={c.description}>
                      {c.description || "—"}
                    </div>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button
                        onClick={() => handleDelete(c.categoryId)}
                        className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                        title="Xóa danh mục"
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
        totalItems={filteredCategories.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        itemLabel="danh mục"
      />

      {/* MODAL */}
      <CategoryFormModal
        isOpen={showModal}
        editItem={editItem}
        form={form}
        setForm={setForm}
        formError={formError}
        submitting={submitting}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}