import { useEffect, useState } from "react";
import userService from "../../services/userService";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const customers = await userService.getAll();
        setCustomers(customers);
      } catch (error) {
        setError("Không thể tải danh sách khách hàng");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const formatVND = (price) => {
    if (!price) return "0 ₫";
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleExportCSV = () => {
    if (customers.length === 0) return;
    
    const headers = ['ID', 'Họ và tên', 'Email', 'SĐT', 'Số đơn', 'Tổng chi tiêu', 'Trạng thái'];
    
    const csvRows = customers.map(c => [
      c.accountId,
      `"${c.fullName || ''}"`,
      `"${c.email || ''}"`,
      `"${c.phone || ''}"`,
      c.totalOrders || 0,
      c.totalSpent || 0,
      c.status
    ].join(','));
    
    const csvString = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `khach_hang_${new Date().getTime()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const totalPages = Math.ceil(customers.length / itemsPerPage);
  const currentCustomers = customers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Quản lý khách hàng</h1>
          <p className="text-sm text-gray-400 mt-1">
            Danh sách tất cả khách hàng đã đăng ký trên hệ thống
          </p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Xuất CSV
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm border border-red-200">
          {error}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-gray-800">
        <table className="w-full text-sm text-gray-300">
          <thead className="bg-[#111] text-gray-400 border-b border-gray-800">
            <tr>
              <th className="px-4 py-3 text-left font-medium">ID</th>
              <th className="px-4 py-3 text-left font-medium">Họ và tên</th>
              <th className="px-4 py-3 text-left font-medium">Email / SĐT</th>
              <th className="px-4 py-3 text-center font-medium">Số đơn</th>
              <th className="px-4 py-3 text-right font-medium">Tổng chi tiêu</th>
              <th className="px-4 py-3 text-center font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {currentCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-gray-400">
                  Chưa có khách hàng nào
                </td>
              </tr>
            ) : (
              currentCustomers.map(c => (
                <tr key={c.accountId} className="hover:bg-[#1a1a1a] transition-colors border-b border-gray-800/50 last:border-0">
                  <td className="px-4 py-3">{c.accountId}</td>
                  <td className="px-4 py-3 font-medium text-white">{c.fullName || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="text-gray-300">{c.email}</div>
                    <div className="text-xs text-gray-500">{c.phone || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-center font-medium">{c.totalOrders || 0}</td>
                  <td className="px-4 py-3 text-right text-green-400 font-semibold">{formatVND(c.totalSpent)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${c.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="flex justify-end p-4 border-t border-gray-800 bg-[#111]">
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trang trước
              </button>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trang sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
