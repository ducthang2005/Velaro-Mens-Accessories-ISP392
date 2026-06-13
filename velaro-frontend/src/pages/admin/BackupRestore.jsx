import React, { useState, useEffect } from 'react';
import { 
  Database, RefreshCw, Trash2, DownloadCloud, 
  AlertTriangle, CheckCircle2, Search, X
} from 'lucide-react';
import adminService from '../../services/adminService';

const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('vi-VN');
};

const BackupRestore = () => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: '', fileName: '' });

  const fetchBackups = async () => {
    try {
      setLoading(true);
      const data = await adminService.getBackups();
      setBackups(data);
    } catch (error) {
      alert(error.message || 'Lỗi tải danh sách sao lưu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async () => {
    try {
      setIsProcessing(true);
      await adminService.createBackup();
      alert('Sao lưu thành công!');
      fetchBackups();
    } catch (error) {
      alert(error.message || 'Lỗi sao lưu');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setIsProcessing(true);
      setConfirmModal({ isOpen: false, type: '', fileName: '' });
      await adminService.restoreBackup(confirmModal.fileName);
      alert('Khôi phục thành công!');
      setTimeout(() => window.location.reload(), 2000);
    } catch (error) {
      alert(error.message || 'Lỗi khôi phục');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsProcessing(true);
      await adminService.deleteBackup(confirmModal.fileName);
      alert('Xóa bản sao lưu thành công');
      fetchBackups();
      setConfirmModal({ isOpen: false, type: '', fileName: '' });
    } catch (error) {
      alert(error.message || 'Lỗi xóa file');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredBackups = backups.filter(b => b.fileName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-6 h-6 text-[#A10550]" />
            Sao lưu & Khôi phục
          </h1>
          <p className="text-gray-500 mt-1">Quản lý các bản sao lưu hệ thống an toàn</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={fetchBackups}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Làm mới"
            disabled={isProcessing}
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleCreateBackup}
            disabled={isProcessing}
            className="flex items-center gap-2 px-4 py-2 bg-[#A10550] text-white rounded-lg hover:bg-[#800440] transition-colors shadow-sm disabled:opacity-50"
          >
            <DownloadCloud className="w-4 h-4" />
            <span className="font-medium">Tạo Bản Sao Lưu</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm tên file..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A10550]/20 focus:border-[#A10550] transition-all bg-white text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-semibold">Tên File</th>
                <th className="px-6 py-4 font-semibold">Ngày tạo</th>
                <th className="px-6 py-4 font-semibold">Kích thước</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>Đang tải dữ liệu...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredBackups.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                    <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-base font-medium text-gray-900">Không có bản sao lưu nào</p>
                    <p className="mt-1">Hãy tạo bản sao lưu đầu tiên để bảo vệ dữ liệu của bạn.</p>
                  </td>
                </tr>
              ) : (
                filteredBackups.map((backup, index) => (
                  <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-emerald-500" />
                        {backup.fileName}
                      </div>
                    </td>
                    <td className="px-6 py-4">{formatDate(backup.createdAt)}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-medium">
                        {formatBytes(backup.size)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setConfirmModal({ isOpen: true, type: 'restore', fileName: backup.fileName })}
                          disabled={isProcessing}
                          className="px-3 py-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Khôi phục
                        </button>
                        <button
                          onClick={() => setConfirmModal({ isOpen: true, type: 'delete', fileName: backup.fileName })}
                          disabled={isProcessing}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className={`p-6 border-b ${confirmModal.type === 'restore' ? 'border-amber-100 bg-amber-50/50' : 'border-red-100 bg-red-50/50'}`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${confirmModal.type === 'restore' ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'}`}>
                  {confirmModal.type === 'restore' ? <AlertTriangle className="w-6 h-6" /> : <Trash2 className="w-6 h-6" />}
                </div>
                <button 
                  onClick={() => setConfirmModal({ isOpen: false, type: '', fileName: '' })}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {confirmModal.type === 'restore' ? 'Xác nhận khôi phục dữ liệu?' : 'Xóa bản sao lưu?'}
              </h3>
              <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                {confirmModal.type === 'restore' 
                  ? 'Việc này sẽ GHI ĐÈ toàn bộ dữ liệu hiện tại bằng dữ liệu từ bản sao lưu này. Mọi thay đổi sau thời điểm sao lưu sẽ bị mất vĩnh viễn. Bạn có chắc chắn?' 
                  : 'Hành động này không thể hoàn tác. File sao lưu sẽ bị xóa vĩnh viễn khỏi máy chủ.'}
              </p>
              <div className="mt-4 p-3 bg-white/60 rounded-lg border border-gray-200 text-sm font-medium text-gray-900 break-all">
                {confirmModal.fileName}
              </div>
            </div>
            <div className="p-4 bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ isOpen: false, type: '', fileName: '' })}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 bg-gray-100 rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={confirmModal.type === 'restore' ? handleRestore : handleDelete}
                disabled={isProcessing}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors flex items-center gap-2 ${
                  confirmModal.type === 'restore' 
                    ? 'bg-amber-500 hover:bg-amber-600' 
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {isProcessing && <RefreshCw className="w-4 h-4 animate-spin" />}
                {confirmModal.type === 'restore' ? 'Tiến hành Khôi phục' : 'Xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BackupRestore;
