import React, { useState, useEffect } from 'react';
import InternalAccountsTable from '../../components/admin/InternalAccountsTable';
import CreateAccountModal from '../../components/admin/CreateAccountModal';
import EditAccountModal from '../../components/admin/EditAccountModal';
import adminService from '../../services/adminService';
import { Plus, UserCog } from 'lucide-react';
import { useInternalAccounts } from "../../context/InternalAccountsContext";
import VelaroLoader from '../../components/common/VelaroLoader';

export default function InternalAccounts() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const {
    accounts,
    setAccounts,
    isLoading,
    fetchAccounts,
  } = useInternalAccounts();

  useEffect(() => {
    if (accounts.length === 0) {
      fetchAccounts();
    }
  }, []);

  // Hàm xử lý gạt nút trạng thái
  const handleToggleStatus = async (accountId) => {
    try {
      await adminService.toggleAccountStatus(accountId);
      // Nếu thành công thì update UI
      setAccounts(accounts.map(acc => {
        if (acc.id === accountId) {
          return { ...acc, status: acc.status === 'active' ? 'inactive' : 'active' };
        }
        return acc;
      }));
    } catch (error) {
      console.error(error);
      alert('Thay đổi trạng thái thất bại!');
    }
  };

  // Hàm xử lý Submit Form Create
  const handleCreateAccount = async (formData) => {
    try {
      const dataToSend = {
        fullName: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };

      await adminService.createInternalAccount(dataToSend);
      alert('Tạo tài khoản thành công!');
      setIsModalOpen(false);
      // Gọi lại API để lấy danh sách mới nhất
      fetchAccounts();
    } catch (error) {
      console.error(error);
      alert(typeof error === 'string' ? error : 'Tạo tài khoản thất bại do lỗi hệ thống.');
    }
  };

  const handleEdit = (account) => {
    setAccountToEdit(account);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (accountId, formData) => {
    try {
      const dataToSend = {
        fullName: formData.name,
        email: formData.email,
        role: formData.role,
        ...(formData.password && { password: formData.password }) // only send password if provided
      };
      await adminService.updateInternalAccount(accountId, dataToSend);
      alert('Cập nhật tài khoản thành công!');
      setIsEditModalOpen(false);
      setAccountToEdit(null);
      fetchAccounts();
    } catch (error) {
      console.error(error);
      alert('Cập nhật tài khoản thất bại!');
    }
  };

  const handleDelete = async (accountId) => {
    try {
      await adminService.deleteInternalAccount(accountId);
      alert('Xóa tài khoản thành công!');
      fetchAccounts();
    } catch (error) {
      console.error(error);
      alert('Xóa tài khoản thất bại!');
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const matchSearch =
      (acc.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (acc.email || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchRole =
      selectedRole === "ALL" ||
      acc.role === selectedRole;

    const matchStatus =
      selectedStatus === "ALL" ||
      acc.status === selectedStatus;

    return matchSearch && matchRole && matchStatus;
  });

  return (
    <div>
      <div className="flex justify-between items-start mb-6">

        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-textPrimary via-textSecondary to-textMuted">
            <UserCog size={28} className="text-[#d4af37]" />
            Admin Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            Theo dõi, quản lý và kiểm soát quyền truy cập của các tài khoản nội bộ.
          </p>
        </div>


        <div className="flex items-center gap-4">
          <div className="bg-secondary px-4 py-2 rounded-lg border border-borderColor flex items-center shadow-inner">
            <span className="font-medium text-textSecondary mr-2">
              Tổng nhân sự:
            </span>

            <span className="font-bold text-textPrimary text-lg">
              {filteredAccounts.length}
            </span>

            <span className="text-xs text-textMuted ml-3 border-l border-borderColor pl-3">
              Manager: {filteredAccounts.filter(a => a.role === "manager").length} |
              Staff: {filteredAccounts.filter(a => a.role === "staff").length}
            </span>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-textPrimary text-primary px-4 py-2 rounded-lg hover:opacity-80 transition-colors flex items-center space-x-2 shadow-md border border-borderColor"
          >
            <Plus size={18} />
            <span>Tạo tài khoản</span>
          </button>
        </div>

      </div>
      <div className="mb-4 flex items-center gap-4">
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
            placeholder="Tìm theo tên, email, ..."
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

        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="bg-secondary border border-borderColor rounded-lg px-4 py-2 text-sm text-textPrimary focus:outline-none focus:border-gray-500"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="manager">Manager</option>
          <option value="staff">Staff</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-secondary border border-borderColor rounded-lg px-4 py-2 text-sm text-textPrimary focus:outline-none focus:border-gray-500"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Truyền State và Hàm xử lý xuống UI Component */}
      <div className="min-h-[442px]">
        {isLoading ? (
          <VelaroLoader label="Đang tải danh sách tài khoản..." minHeight="min-h-[442px]" />
        ) : (
          <InternalAccountsTable
            accounts={filteredAccounts}
            onToggleStatus={handleToggleStatus}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <CreateAccountModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateAccount}
      />

      <EditAccountModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setAccountToEdit(null);
        }}
        onSubmit={handleEditSubmit}
        account={accountToEdit}
      />
    </div>
  );
}
