import React, { useState, useEffect } from 'react';
import SecurityLogsTable from '../../components/admin/SecurityLogsTable';
import adminService from '../../services/adminService';
import { ShieldCheck, RefreshCw } from 'lucide-react';

export default function SecurityLogs() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getSecurityLogs();
      setLogs(data);
    } catch (error) {
      console.error('Lỗi lấy nhật ký:', error);
      alert('Không thể lấy danh sách nhật ký bảo mật.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-serif text-white flex items-center gap-2">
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
          <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          <span>Làm mới</span>
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-10 text-gray-500">Đang tải nhật ký...</div>
      ) : (
        <SecurityLogsTable logs={logs} />
      )}
    </div>
  );
}
