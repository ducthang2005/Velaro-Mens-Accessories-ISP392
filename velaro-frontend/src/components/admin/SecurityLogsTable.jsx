import React, { useState } from 'react';

export default function SecurityLogsTable({ logs }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentLogs = logs.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const getActionBadge = (action) => {
    switch (action) {
      case 'LOGIN_SUCCESS':
        return <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-md text-xs font-medium">Đăng nhập OK</span>;
      case 'LOGIN_FAILED':
        return <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-md text-xs font-medium">Đăng nhập Lỗi</span>;
      case 'CREATE_ACCOUNT':
        return <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md text-xs font-medium">Tạo tài khoản</span>;
      case 'REGISTER_SUCCESS':
        return <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-md text-xs font-medium">Khách hàng Đăng ký</span>;
      case 'TOGGLE_STATUS':
        return <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-md text-xs font-medium">Đổi trạng thái</span>;
      default:
        return <span className="px-2 py-1 bg-gray-700 text-textSecondary rounded-md text-xs font-medium">{action}</span>;
    }
  };

  return (
    <div className="bg-secondary rounded-xl shadow-2xl border border-borderColor overflow-hidden mt-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-tertiary border-b border-borderColor">
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Thời gian</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest w-48">Hành động</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Thực hiện bởi (Email)</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest w-48">IP Address</th>
              <th className="py-4 px-6 font-semibold text-sm text-textSecondary uppercase tracking-widest">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {currentLogs.map((log) => (
              <tr key={log.logId} className="border-b border-borderColor/50 hover:bg-tertiary transition-colors">
                <td className="py-4 px-6 text-sm text-textSecondary whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString('vi-VN')}
                </td>
                <td className="py-4 px-6">
                  {getActionBadge(log.action)}
                </td>
                <td className="py-4 px-6 font-medium text-textPrimary">{log.email || 'SYSTEM'}</td>
                <td className="py-4 px-6 text-textMuted text-sm font-mono">{log.ipAddress}</td>
                <td className="py-4 px-6 text-textSecondary text-sm">{log.details}</td>
              </tr>
            ))}
            {currentLogs.length === 0 && (
              <tr>
                <td colSpan="5" className="py-8 text-center text-textMuted">Chưa có bản ghi nhật ký nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end px-6 py-4 border-t border-borderColor bg-secondary rounded-b-2xl">
          <div className="flex gap-2">
            <button 
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Trang trước
            </button>
            <button 
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Trang sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
