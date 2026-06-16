import { useEffect, useState } from "react";
import api from "../../services/api";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(API_ENDPOINTS.USERS)
      .then(res => setCustomers(res.data))
      .catch(() => setError("Không thể tải danh sách khách hàng"))
      .finally(() => setLoading(false));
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
          <p className="text-sm text-gray-300 mt-1">
            Danh sách tất cả khách hàng đã đăng ký trên hệ thống
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm border border-red-200">
          {error}
        </div>
      )}

      <table className="w-full border text-sm text-black bg-white">
        <thead className="bg-gray-200">
          <tr>
            <th className="border px-3 py-2 text-left">ID</th>
            <th className="border px-3 py-2 text-left">Họ và tên</th>
            <th className="border px-3 py-2 text-left">Email / SĐT</th>
            <th className="border px-3 py-2 text-center">Số đơn</th>
            <th className="border px-3 py-2 text-right">Tổng chi tiêu</th>
            <th className="border px-3 py-2 text-center">Trạng thái</th>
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
              <tr key={c.accountId} className="hover:bg-gray-50">
                <td className="border px-3 py-2">{c.accountId}</td>
                <td className="border px-3 py-2 font-medium">{c.fullName || "—"}</td>
                <td className="border px-3 py-2">
                  <div className="text-gray-600">{c.email}</div>
                  <div className="text-xs text-gray-400">{c.phone || "—"}</div>
                </td>
                <td className="border px-3 py-2 text-center font-medium">{c.totalOrders || 0}</td>
                <td className="border px-3 py-2 text-right text-green-600 font-semibold">{formatVND(c.totalSpent)}</td>
                <td className="border px-3 py-2 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {c.status || "active"}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
