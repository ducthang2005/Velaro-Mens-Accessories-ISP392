import React, { useState, useEffect } from 'react';
import InternalAccountsTable from '../../components/admin/InternalAccountsTable';
import CreateAccountModal from '../../components/admin/CreateAccountModal';
import EditAccountModal from '../../components/admin/EditAccountModal';
import adminService from '../../services/adminService';
import { Plus, UserCog } from 'lucide-react';

export default function InternalAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch từ Backend
  const fetchAccounts = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getInternalAccounts();
      // Backend trả về mảng các Account
      // Ta cần map lại một chút nếu tên trường khác (ví dụ: fullName -> name)
      const mappedData = data.map(acc => ({
        id: acc.accountId,
        name: acc.fullName,
        email: acc.email,
        role: acc.role,
        status: acc.status
      }));
      setAccounts(mappedData);
    } catch (error) {
      console.error('Lỗi lấy danh sách:', error);
      alert('Không thể lấy danh sách tài khoản.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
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

  if (isLoading) {
    return <div className="text-center py-10">Đang tải dữ liệu...</div>;
  }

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
              {accounts.length}
            </span>

            <span className="text-xs text-textMuted ml-3 border-l border-borderColor pl-3">
              Manager: {accounts.filter(a => a.role === 'manager').length} | Staff: {accounts.filter(a => a.role === 'staff').length}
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

      {/* Truyền State và Hàm xử lý xuống UI Component */}
      <InternalAccountsTable
        accounts={accounts}
        onToggleStatus={handleToggleStatus}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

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
