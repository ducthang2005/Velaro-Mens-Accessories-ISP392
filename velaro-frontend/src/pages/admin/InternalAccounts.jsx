import React, { useState, useEffect } from 'react';
import InternalAccountsTable from '../../components/admin/InternalAccountsTable';
import CreateAccountModal from '../../components/admin/CreateAccountModal';
import adminService from '../../services/adminService';
import { Plus } from 'lucide-react';

export default function InternalAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  // Hàm xử lý Submit Form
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

  if (isLoading) {
    return <div className="text-center py-10">Đang tải dữ liệu...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-serif text-[#1a1a1a]">Quản lý Nhân sự Nội bộ</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#1a1a1a] text-[#d4af37] px-4 py-2 rounded-lg hover:bg-[#333333] transition-colors flex items-center space-x-2 shadow-md border border-[#333333]"
        >
          <Plus size={18} />
          <span>Tạo tài khoản</span>
        </button>
      </div>

      <p className="text-gray-500 mb-6">
        Danh sách các tài khoản quản trị viên và nhân viên đang hoạt động trong hệ thống.
      </p>

      {/* Truyền State và Hàm xử lý xuống UI Component */}
      <InternalAccountsTable 
        accounts={accounts} 
        onToggleStatus={handleToggleStatus} 
      />

      <CreateAccountModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateAccount}
      />
    </div>
  );
}
