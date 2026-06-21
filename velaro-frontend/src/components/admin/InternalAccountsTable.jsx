import React from 'react';

export default function InternalAccountsTable({ accounts, onToggleStatus }) {
  return (
    <div className="bg-[#0f0f0f] rounded-xl shadow-2xl border border-gray-800 overflow-hidden mt-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#1a1a1a] border-b border-gray-800">
              <th className="py-4 px-6 font-semibold text-sm text-gray-300 uppercase tracking-widest">Tên nhân viên</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-300 uppercase tracking-widest">Email</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-300 uppercase tracking-widest">Vai trò</th>
              <th className="py-4 px-6 font-semibold text-sm text-gray-300 uppercase tracking-widest text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc) => (
              <tr key={acc.id} className="border-b border-gray-800/50 hover:bg-[#1a1a1a] transition-colors">
                <td className="py-4 px-6">
                  <p className="font-medium text-gray-200">{acc.name}</p>
                </td>
                <td className="py-4 px-6 text-gray-500 text-sm">{acc.email}</td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    acc.role === 'manager' 
                      ? 'bg-yellow-500/20 text-yellow-500' 
                      : 'bg-gray-800 text-gray-400'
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
    </div>
  );
}
