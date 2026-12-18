import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import userService from "../../services/userService";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import CustomerFormModal from "../../components/manager/CustomerFormModal";
import ManagerPagination from "../../components/manager/ManagerPagination";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', status: 'active' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const itemsPerPage = 7;

  const fetchCustomers = async () => {
    try {
      const data = await userService.getAll();
      setCustomers(data);
    } catch (error) {
      setError("Không thể tải danh sách khách hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const formatVND = (price) => {
    if (!price) return "0 ₫";
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const openAddModal = () => {
    setSelectedCustomer(null);
    setFormData({ fullName: '', email: '', phone: '', status: 'active' });
    setFormError('');
    setIsEditModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handleEditClick = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      fullName: customer.fullName || '',
      email: customer.email || '',
      phone: customer.phone || '',
      status: customer.status || 'active'
    });
    setFormError('');
    setIsAddModalOpen(false);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = async (customer) => {
    if (window.confirm(`Bạn có chắc muốn xóa khách hàng ${customer.fullName || customer.email}?`)) {
      try {
        await userService.delete(customer.accountId);
        toast.success("Đã xóa khách hàng!");
        fetchCustomers();
      } catch {
        toast.error("Lỗi khi xóa khách hàng!");
      }
    }
  };

  const handleAddSubmit = async () => {
    if (!formData.fullName.trim() || !formData.email.trim()) {
      setFormError("Vui lòng nhập đầy đủ họ tên và email.");
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await userService.create(formData);
      toast.success("Thêm khách hàng thành công!");
      setIsAddModalOpen(false);
      setFormData({ fullName: '', email: '', phone: '', status: 'active' });
      fetchCustomers();
    } catch {
      toast.error("Lỗi khi thêm khách hàng! Vui lòng kiểm tra email đã tồn tại chưa.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!formData.fullName.trim() || !formData.email.trim()) {
      setFormError("Vui lòng nhập đầy đủ họ tên và email.");
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await userService.update(selectedCustomer.accountId, formData);
      toast.success("Cập nhật khách hàng thành công!");
      setIsEditModalOpen(false);
      fetchCustomers();
    } catch {
      toast.error("Lỗi khi cập nhật khách hàng!");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <TablePageSkeleton title="Quản lý Khách hàng" />;
  }

  const filteredCustomers = customers.filter((c) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (c.fullName || "").toLowerCase().includes(term) ||
      (c.email || "").toLowerCase().includes(term) ||
      (c.phone || "").toLowerCase().includes(term)
    );
  });

  const currentCustomers = filteredCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý khách hàng</h1>
          <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
            Tổng số: <span className="text-textPrimary font-semibold">{filteredCustomers.length}</span> khách hàng
          </span>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Thêm khách hàng mới
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 text-red-700 dark:text-red-400 rounded-xl text-sm border border-red-500/25">
          {error}
        </div>
      )}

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
            placeholder="Tìm theo tên, email hoặc SĐT..."
            className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Mobile Card View (< md) */}
      <div className="md:hidden space-y-3">
        {currentCustomers.length === 0 ? (
          <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
            {searchTerm ? "Không tìm thấy khách hàng phù hợp" : "Chưa có khách hàng nào"}
          </div>
        ) : (
          currentCustomers.map((c) => {
            const statusBadgeCls =
              c.status === "active"
                ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30"
                : c.status === "pending"
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30"
                  : "bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30";
            const statusText =
              c.status === "active"
                ? "Hoạt động"
                : c.status === "pending"
                  ? "Chờ xử lý"
                  : c.status === "suspended"
                    ? "Tạm khóa"
                    : c.status;
            return (
              <div
                key={c.accountId}
                className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-textPrimary truncate">{c.fullName || "—"}</h3>
                      <span className="text-[11px] text-textMuted tabular-nums">#{c.accountId}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-textSecondary truncate">{c.email}</p>
                    <p className="text-[11px] text-textMuted">{c.phone || "Chưa có SĐT"}</p>
                  </div>
                  <span className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusBadgeCls}`}>
                    {statusText}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-borderColor/60 pt-2 text-xs">
                  <div>
                    <p className="text-[11px] text-textMuted">Số đơn</p>
                    <p className="font-semibold text-textPrimary tabular-nums">{c.totalOrders || 0} đơn</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-textMuted">Tổng chi tiêu</p>
                    <p className="font-bold text-emerald-700 dark:text-green-400 tabular-nums">{formatVND(c.totalSpent)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-borderColor/60 pt-2">
                  <button
                    type="button"
                    onClick={() => handleEditClick(c)}
                    className="inline-flex h-8 items-center rounded-lg border border-blue-600/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(c)}
                    className="inline-flex h-8 items-center rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop & Tablet Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
        <table className="w-full min-w-[820px] text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-14 px-4 py-3 text-left font-semibold whitespace-nowrap">ID</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Họ và tên</th>
              <th className="px-4 py-3 text-left font-semibold">Email / SĐT</th>
              <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Số đơn</th>
              <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Tổng chi tiêu</th>
              <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Trạng thái</th>
              <th className="w-24 px-4 py-3 text-center font-semibold whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {currentCustomers.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-textSecondary">
                  {searchTerm ? "Không tìm thấy khách hàng phù hợp" : "Chưa có khách hàng nào"}
                </td>
              </tr>
            ) : (
              currentCustomers.map(c => (
                <tr key={c.accountId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-4 py-2 align-middle whitespace-nowrap tabular-nums ${rowHeightClass}`}>{c.accountId}</td>
                  <td className={`px-4 py-2 align-middle font-medium text-textPrimary whitespace-nowrap ${rowHeightClass}`}>{c.fullName || "—"}</td>
                  <td className={`px-4 py-2 align-middle max-w-[260px] ${rowHeightClass}`}>
                    <div className="text-textSecondary truncate">{c.email}</div>
                    <div className="text-xs text-textMuted">{c.phone || "—"}</div>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center font-medium whitespace-nowrap tabular-nums ${rowHeightClass}`}>{c.totalOrders || 0}</td>
                  <td className={`px-4 py-2 align-middle text-right text-emerald-700 dark:text-green-400 font-semibold whitespace-nowrap tabular-nums ${rowHeightClass}`}>{formatVND(c.totalSpent)}</td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <span className={`inline-block px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${c.status === 'active' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30' : c.status === 'pending' ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30' : 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30'}`}>
                      {c.status === 'active' ? 'Hoạt động' : c.status === 'pending' ? 'Chờ xử lý' : c.status === 'suspended' ? 'Tạm khóa' : c.status}
                    </span>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <div className="flex min-h-[24px] items-center justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(c)}
                        className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(c)}
                        className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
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
      <ManagerPagination
        currentPage={currentPage}
        totalItems={filteredCustomers.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        itemLabel="khách hàng"
      />

      {/* Add / Edit Modal */}
      <CustomerFormModal
        isOpen={isAddModalOpen || (isEditModalOpen && Boolean(selectedCustomer))}
        mode={isEditModalOpen ? "edit" : "add"}
        selectedCustomer={selectedCustomer}
        formData={formData}
        setFormData={setFormData}
        formError={formError}
        submitting={submitting}
        formatVND={formatVND}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
          setFormError('');
        }}
        onSubmit={isEditModalOpen ? handleEditSubmit : handleAddSubmit}
      />
    </div>
  );
}