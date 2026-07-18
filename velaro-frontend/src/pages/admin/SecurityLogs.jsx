import React, { useEffect } from 'react';
import SecurityLogsTable from '../../components/admin/SecurityLogsTable';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { useSecurityLogs } from "../../context/SecurityLogsContext";

export default function SecurityLogs() {

  const {
    logs,
    isLoading,
    fetchLogs
  } = useSecurityLogs();


  useEffect(() => {
    if (!logs.length) {
      fetchLogs();
    }
  }, [logs]);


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


      {isLoading ? (
        <div className="text-center py-10 text-gray-500">
          Đang tải nhật ký...
        </div>
      ) : (
        <SecurityLogsTable logs={logs} />
      )}

    </div>
  );
}