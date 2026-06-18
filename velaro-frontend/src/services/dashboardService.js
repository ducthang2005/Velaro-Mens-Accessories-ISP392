// services/dashboardService.js
export const fetchDashboardStats = async () => {
    const response = await fetch('/api/v1/dashboard/stats', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            // 'Authorization': `Bearer ${token}` // Nếu có bảo mật
        }
    });
    if (!response.ok) throw new Error('Không thể tải dữ liệu');
    return response.json();
    // API nên trả về dạng: { totalRevenue: 1000000, totalOrders: 50, pendingOrders: 5, totalUsers: 120, growth: 12.5 }
};