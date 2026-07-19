import React, { useState } from 'react';

export default function SecurityLogsTable({ logs }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const rowHeightClass = "h-[44px] min-h-[44px]";

  const totalPages = Math.max(
    1,
    Math.ceil(logs.length / itemsPerPage)
  );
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
      case "LOGIN_SUCCESS":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
            Đăng nhập OK
          </span>
        );

      case "LOGIN_FAILED":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
            Đăng nhập lỗi
          </span>
        );

      case "CREATE_ACCOUNT":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Tạo tài khoản
          </span>
        );

      case "REGISTER_SUCCESS":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Đăng ký
          </span>
        );

      case "TOGGLE_STATUS":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
            Đổi trạng thái
          </span>
        );

      default:
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20">
            {action}
          </span>
        );
    }
  };

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[442px]">
        <table className="w-full table-fixed text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-[18%] px-4 py-3 text-left font-medium">
                Thời gian
              </th>
              <th className="w-[25%] px-4 py-3 text-left font-medium">
                Hành động
              </th>
              <th className="w-[25%] px-4 py-3 text-left font-medium">
                Email
              </th>
              <th className="w-[15%] px-4 py-3 text-left font-medium">
                IP Address
              </th>
              <th className="w-[27%] px-4 py-3 text-left font-medium">
                Chi tiết
              </th>
            </tr>
          </thead>

          <tbody>
            {currentLogs.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-4 text-textSecondary"
                >
                  Chưa có bản ghi nhật ký nào.
                </td>
              </tr>
            ) : (
              currentLogs.map((log) => (
                <tr
                  key={log.logId}
                  className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}
                >
                  <td
                    className={`px-3 py-1 align-middle text-sm ${rowHeightClass}`}
                  >
                    {new Date(log.timestamp).toLocaleString("vi-VN")}
                  </td>

                  <td
                    className={`px-3 py-1 align-middle ${rowHeightClass}`}
                  >
                    {getActionBadge(log.action)}
                  </td>

                  <td
                    className={`px-3 py-1 align-middle font-medium text-textPrimary truncate ${rowHeightClass}`}
                  >
                    {log.email || "SYSTEM"}
                  </td>

                  <td
                    className={`px-3 py-1 align-middle text-textMuted text-sm font-mono truncate ${rowHeightClass}`}
                  >
                    {log.ipAddress}
                  </td>

                  <td
                    className={`px-3 py-1 align-middle text-textSecondary truncate ${rowHeightClass}`}
                  >
                    {log.details}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-end p-4">
        <div className="flex gap-2">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trang trước
          </button>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  );
}
