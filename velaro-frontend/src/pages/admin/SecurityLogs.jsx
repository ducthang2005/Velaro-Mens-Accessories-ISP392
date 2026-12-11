import React, { useEffect, useState } from "react";
import SecurityLogsTable from '../../components/admin/SecurityLogsTable';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { useSecurityLogs } from "../../context/SecurityLogsContext";
import VelaroLoader from "../../components/common/VelaroLoader";

export default function SecurityLogs() {

  const {
    logs,
    isLoading,
    fetchLogs
  } = useSecurityLogs();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAction, setSelectedAction] = useState("ALL");

  useEffect(() => {
    if (!logs.length) {
      fetchLogs();
    }
  }, [logs]);

  const filteredLogs = logs.filter((log) => {
    const matchSearch =
      (log.email || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (log.details || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (log.ipAddress || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchAction =
      selectedAction === "ALL" ||
      log.action === selectedAction;

    return matchSearch && matchAction;
  });

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-textPrimary via-textSecondary to-textMuted">
            <ShieldCheck size={28} className="text-[#d4af37]" />
            Nhật ký Bảo mật
          </h1>

          <p className="text-gray-500 mt-1">
            Theo dõi và giám sát các hoạt động quan trọng trong hệ thống.
          </p>
        </div>

        <div className="flex items-center gap-4">

          <div className="bg-secondary px-4 py-2 rounded-lg border border-borderColor flex items-center shadow-inner">
            <span className="font-medium text-textSecondary mr-2">
              Tổng log:
            </span>

            <span className="font-bold text-textPrimary text-lg">
              {filteredLogs.length}
            </span>
          </div>

          <button
            onClick={fetchLogs}
            disabled={isLoading}
            className="bg-[#1a1a1a] text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors flex items-center space-x-2 shadow-sm border border-gray-700 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin" : ""}
            />

            <span>Làm mới</span>
          </button>

        </div>
      </div>

      <div className="mb-4 flex items-center gap-4">

        {/* Search */}
        <div className="relative max-w-sm w-full">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"
            />
          </svg>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo email, nội dung hoặc IP..."
            className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
          />

          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter */}
        <select
          value={selectedAction}
          onChange={(e) => setSelectedAction(e.target.value)}
          className="bg-secondary border border-borderColor rounded-lg px-4 py-2 text-sm text-textPrimary focus:outline-none focus:border-gray-500"
        >
          <option value="ALL">Tất cả hành động</option>
          <option value="LOGIN_SUCCESS">Đăng nhập thành công</option>
          <option value="LOGIN_FAILED">Đăng nhập thất bại</option>
          <option value="CREATE_ACCOUNT">Tạo tài khoản</option>
          <option value="REGISTER_SUCCESS">Đăng ký khách hàng</option>
          <option value="TOGGLE_STATUS">Đổi trạng thái</option>
        </select>

      </div>

      {isLoading ? (
        <VelaroLoader label="Đang tải nhật ký hệ thống..." minHeight="min-h-[40vh]" />
      ) : (
        <SecurityLogsTable logs={filteredLogs} />
      )}

    </div>
  );
}