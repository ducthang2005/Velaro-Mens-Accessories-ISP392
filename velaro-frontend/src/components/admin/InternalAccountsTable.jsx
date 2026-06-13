import React from 'react';

export default function InternalAccountsTable({ accounts, onToggleStatus }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f8f6f0] border-b border-gray-200">
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Tên nhân viên</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Email</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Vai trò</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a] text-center">Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((acc) => (
            <tr key={acc.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
              <td className="py-4 px-6">
                <p className="font-medium text-[#1a1a1a]">{acc.name}</p>
              </td>
              <td className="py-4 px-6 text-gray-600 text-sm">{acc.email}</td>
              <td className="py-4 px-6">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  acc.role === 'manager' 
                    ? 'bg-[#d4af37]/20 text-[#a38015]' 
                    : 'bg-gray-200 text-gray-700'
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
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#d4af37]"></div>
                </label>
              </td>
            </tr>
          ))}
          {accounts.length === 0 && (
            <tr>
              <td colSpan="4" className="py-8 text-center text-gray-500">Chưa có tài khoản nội bộ nào.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
