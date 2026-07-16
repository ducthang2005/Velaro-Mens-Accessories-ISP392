import React from 'react';

export default function InternalAccountsTable({ accounts, onToggleStatus, onEdit, onDelete }) {
  return (
    <div className="bg-secondary rounded-xl shadow-2xl border border-borderColor overflow-hidden mt-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-tertiary border-b border-borderColor">
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Tên nhân viên</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Email</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Vai trò</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest text-center">Trạng thái</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc) => (
              <tr key={acc.id} className="border-b border-borderColor/50 hover:bg-tertiary transition-colors">
                <td className="py-4 px-6">
                  <p className="font-medium text-textPrimary">{acc.name}</p>
                </td>
                <td className="py-4 px-6 text-textMuted text-sm">{acc.email}</td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    acc.role === 'manager' 
                      ? 'bg-yellow-500/20 text-yellow-500' 
                      : 'bg-tertiary text-textSecondary'
                  }`}>
                    {acc.role.toUpperCase()}
                  </span>
                </td>
                <td className="py-4 px-6 text-center">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={acc.status === 'active'}
                      onChange={() => onToggleStatus(acc.id)}
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#d4af37]"></div>
                  </label>
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="flex justify-center space-x-3">
                    <button 
                      onClick={() => onEdit(acc)}
                      className="text-textSecondary hover:text-[#d4af37] transition-colors"
                      title="Sửa"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button 
                      onClick={() => {
                        if(window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
                          onDelete(acc.id);
                        }
                      }}
                      className="text-textSecondary hover:text-red-500 transition-colors"
                      title="Xóa"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {accounts.length === 0 && (
              <tr>
                <td colSpan="5" className="py-8 text-center text-textMuted">Chưa có tài khoản nội bộ nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
