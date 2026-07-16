import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function EditAccountModal({ isOpen, onClose, onSubmit, account }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '', // optional on edit
    role: 'staff'
  });

  useEffect(() => {
    if (account) {
      setFormData({
        name: account.name || '',
        email: account.email || '',
        password: '',
        role: account.role || 'staff'
      });
    }
  }, [account]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(account.id, formData);
  };

  return (
    <div className="fixed inset-0 bg-primary/50 flex items-center justify-center z-50">
      <div className="bg-secondary rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-tertiary p-4 flex justify-between items-center text-textPrimary">
          <h3 className="font-serif text-lg text-[#d4af37]">Sửa Tài Khoản Nội Bộ</h3>
          <button onClick={onClose} className="text-textSecondary hover:text-textPrimary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Họ tên</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
              className="w-full text-textPrimary bg-transparent border border-borderColor rounded-md px-3 py-2 focus:ring-[#d4af37] focus:border-[#d4af37] outline-none"
              placeholder="Nguyễn Văn A"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Email</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              className="w-full text-textPrimary bg-transparent border border-borderColor rounded-md px-3 py-2 focus:ring-[#d4af37] focus:border-[#d4af37] outline-none"
              placeholder="staff@velaro.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Mật khẩu (để trống nếu không đổi)</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              className="w-full text-textPrimary bg-transparent border border-borderColor rounded-md px-3 py-2 focus:ring-[#d4af37] focus:border-[#d4af37] outline-none"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-1">Vai trò (Role)</label>
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange}
              className="w-full text-textPrimary bg-transparent border border-borderColor rounded-md px-3 py-2 focus:ring-[#d4af37] focus:border-[#d4af37] outline-none"
            >
              <option value="staff">Staff (Nhân viên)</option>
              <option value="manager">Manager (Quản lý)</option>
            </select>
          </div>

          {/* Footer actions */}
          <div className="pt-4 flex justify-end space-x-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 border border-borderColor rounded-md text-textSecondary hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-[#d4af37] text-textPrimary rounded-md hover:bg-[#b5952f] transition-colors shadow-sm"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
