import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import userService from "../../services/userService";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import CustomerFormModal from "../../components/manager/CustomerFormModal";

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

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const currentCustomers = filteredCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const rowHeightClass = "h-[44px] min-h-[44px]";

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-textPrimary">Quản lý khách hàng</h1>
        <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
          Tổng số: <span className="text-textPrimary font-medium">{filteredCustomers.length}</span> khách hàng
        </div>
        <button
          onClick={openAddModal}
          className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg inline-flex items-center gap-2"
        >
          <svg
            className="w-5 h-5"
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
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm border border-red-200">
          {error}
        </div>
      )}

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
            placeholder="Tìm theo tên, email hoặc SĐT..."
            className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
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
              <th className="w-[18%] px-4 py-3 text-left font-medium">Họ và tên</th>
              <th className="w-[24%] px-4 py-3 text-left font-medium">Email / SĐT</th>
              <th className="w-[10%] px-4 py-3 text-center font-medium">Số đơn</th>
              <th className="w-[16%] px-4 py-3 text-right font-medium">Tổng chi tiêu</th>
              <th className="w-[12%] px-4 py-3 text-center font-medium">Trạng thái</th>
              <th className="w-[10%] px-4 py-3 text-center font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {currentCustomers.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-textSecondary">
                  {searchTerm ? "Không tìm thấy khách hàng phù hợp" : "Chưa có khách hàng nào"}
                </td>
              </tr>
            ) : (
              currentCustomers.map(c => (
                <tr key={c.accountId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>{c.accountId}</td>
                  <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{c.fullName || "—"}</td>
                  <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                    <div className="text-textSecondary">{c.email}</div>
                    <div className="text-xs text-textMuted">{c.phone || "—"}</div>
                  </td>
                  <td className={`px-3 py-1 align-middle text-center font-medium leading-none ${rowHeightClass}`}>{c.totalOrders || 0}</td>
                  <td className={`px-3 py-1 align-middle text-right text-green-400 font-semibold leading-none ${rowHeightClass}`}>{formatVND(c.totalSpent)}</td>
                  <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <span className={`px-3 py-1 rounded-md border text-xs font-medium ${c.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : c.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {c.status === 'active' ? 'Hoạt động' : c.status === 'pending' ? 'Chờ xử lý' : c.status === 'suspended' ? 'Tạm khóa' : c.status}
                    </span>
                  </td>
                  <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <div className="flex min-h-[24px] items-center justify-center gap-2">
                      <button
                        onClick={() => handleEditClick(c)}
                        className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(c)}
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