import React from 'react';

export default function SecurityLogsTable({ logs }) {

  const getActionBadge = (action) => {
    switch (action) {
      case 'LOGIN_SUCCESS':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium">Đăng nhập OK</span>;
      case 'LOGIN_FAILED':
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-xs font-medium">Đăng nhập Lỗi</span>;
      case 'CREATE_ACCOUNT':
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-medium">Tạo tài khoản</span>;
      case 'REGISTER_SUCCESS':
        return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-xs font-medium">Khách hàng Đăng ký</span>;
      case 'TOGGLE_STATUS':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-md text-xs font-medium">Đổi trạng thái</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium">{action}</span>;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f8f6f0] border-b border-gray-200">
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Thời gian</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Hành động</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Thực hiện bởi (Email)</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">IP Address</th>
            <th className="py-4 px-6 font-semibold text-sm text-[#1a1a1a]">Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.logId} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
              <td className="py-4 px-6 text-sm text-gray-500 whitespace-nowrap">
                {new Date(log.timestamp).toLocaleString('vi-VN')}
              </td>
              <td className="py-4 px-6">
                {getActionBadge(log.action)}
              </td>
              <td className="py-4 px-6 font-medium text-[#1a1a1a]">{log.email || 'SYSTEM'}</td>
              <td className="py-4 px-6 text-gray-500 text-sm font-mono">{log.ipAddress}</td>
              <td className="py-4 px-6 text-gray-600 text-sm">{log.details}</td>
            </tr>
          ))}
          {logs.length === 0 && (
            <tr>
              <td colSpan="5" className="py-8 text-center text-gray-500">Chưa có bản ghi nhật ký nào.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
