import { useEffect, useState } from "react";
import userService from "../../services/userService";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Quản lý khách hàng</h1>
          <p className="text-sm text-gray-400 mt-1">
            Danh sách tất cả khách hàng đã đăng ký trên hệ thống
          </p>
        </div>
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
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-gray-400">
                  Chưa có khách hàng nào
                </td>
              </tr>
            ) : (
              customers.map(c => (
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
      </div>
    </div>
  );
}
