import React, { useState } from "react";

export default function InternalAccountsTable({
  accounts,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const rowHeightClass = "h-[44px] min-h-[44px]";
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const totalPages = Math.max(1, Math.ceil(accounts.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentAccounts = accounts.slice(startIndex, startIndex + itemsPerPage);

  const getRoleBadge = (role) => {
    switch (role) {
      case "manager":
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
            MANAGER
          </span>
        );

      default:
        return (
          <span className="px-2 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {role.toUpperCase()}
          </span>
        );
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[442px]">
        <table className="w-full table-fixed text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-[20%] px-4 py-3 text-left font-medium">
                Tên nhân viên
              </th>

              <th className="w-[30%] px-4 py-3 text-left font-medium">
                Email
              </th>

              <th className="w-[15%] px-4 py-3 text-left font-medium">
                Vai trò
              </th>

              <th className="w-[15%] px-4 py-3 text-center font-medium">
                Trạng thái
              </th>

              <th className="w-[20%] px-4 py-3 text-center font-medium">
                Hành động
              </th>
            </tr>
          </thead>

          <tbody>
            {currentAccounts.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-4 text-textSecondary"
                >
                  Chưa có tài khoản nội bộ nào.
                </td>
              </tr>
            ) : (
              currentAccounts.map((acc) => (
                <tr
                  key={acc.id}
                  className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}
                >
                  {/* Name */}
                  <td
                    className={`px-3 py-1 align-middle font-medium text-textPrimary ${rowHeightClass}`}
                  >
                    {acc.name}
                  </td>

                  {/* Email */}
                  <td
                    className={`px-3 py-1 align-middle text-textSecondary truncate ${rowHeightClass}`}
                  >
                    {acc.email}
                  </td>

                  {/* Role */}
                  <td
                    className={`px-3 py-1 align-middle ${rowHeightClass}`}
                  >
                    {getRoleBadge(acc.role)}
                  </td>

                  {/* Status */}
                  <td
                    className={`px-3 py-1 align-middle text-center ${rowHeightClass}`}
                  >
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={acc.status === "active"}
                        onChange={() => onToggleStatus(acc.id)}
                      />

                      <div className="w-11 h-6 bg-gray-600 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#d4af37] peer-checked:after:translate-x-full" />
                    </label>
                  </td>

                  {/* Actions */}
                  <td
                    className={`px-3 py-1 align-middle text-center ${rowHeightClass}`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      {/* Edit */}
                      <button
                        onClick={() => onEdit(acc)}
                        className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors"
                        title="Sửa thông tin"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              "Bạn có chắc chắn muốn xóa nhân viên này?"
                            )
                          ) {
                            onDelete(acc.id);
                          }
                        }}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
                        title="Xóa nhân viên"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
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