import { useEffect, useState } from "react";
import api from "../../services/api";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";
import { Link } from "react-router-dom";

const Icon = ({ emoji, bg }) => (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${bg}`}>
        {emoji}
    </div>
);

function StatCard({ label, value, emoji, bg, sub }) {
    return (
        <div className="bg-white rounded-2xl shadow p-5 flex items-center gap-4">
            <Icon emoji={emoji} bg={bg} />
            <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
            </div>
        </div>
    );
}

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalProducts: null,
        totalUsers: null,
        totalRevenue: 128500000,
        totalOrders: 342,
        pendingOrders: 18,
        lowStock: 7,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [productsRes, usersRes] = await Promise.allSettled([
                    api.get(API_ENDPOINTS.PRODUCTS),
                    api.get(API_ENDPOINTS.USERS),
                ]);
                setStats(prev => ({
                    ...prev,
                    totalProducts: productsRes.status === "fulfilled" ? productsRes.value.data.length : "—",
                    totalUsers: usersRes.status === "fulfilled" ? usersRes.value.data.length : "—",
                }));
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">

            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Tổng quan hoạt động kinh doanh</p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <StatCard label="Doanh thu tháng này" value={formatVND(stats.totalRevenue)} emoji="💰" bg="bg-green-100" sub="Cập nhật hôm nay" />
                <StatCard label="Tổng đơn hàng" value={stats.totalOrders} emoji="📦" bg="bg-blue-100" sub={`${stats.pendingOrders} đơn đang chờ xử lý`} />
                <StatCard label="Sản phẩm" value={loading ? "..." : stats.totalProducts} emoji="🛍️" bg="bg-purple-100" sub="Đang hoạt động" />
                <StatCard label="Khách hàng" value={loading ? "..." : stats.totalUsers} emoji="👥" bg="bg-yellow-100" sub="Tài khoản đã đăng ký" />
                <StatCard label="Tồn kho thấp" value={stats.lowStock} emoji="⚠️" bg="bg-red-100" sub="Sản phẩm cần nhập thêm" />
                <StatCard label="Doanh thu hôm nay" value={formatVND(3200000)} emoji="📈" bg="bg-indigo-100" sub="So với hôm qua +12%" />
            </div>

            {/* Quick links */}
            <div className="bg-white rounded-2xl shadow p-5">
                <h2 className="text-lg font-semibold text-gray-700 mb-3">Truy cập nhanh</h2>
                <div className="flex flex-wrap gap-3">
                {[
                        { label: "📋 Quản lý sản phẩm", href: "/manager/products" },
                        { label: "📂 Quản lý danh mục", href: "/manager/categories" },
                        { label: "🛒 Quản lý đơn hàng", href: "/manager/orders" },
                        { label: "👥 Khách hàng", href: "/manager/customers" },
                        { label: "📊 Báo cáo doanh thu", href: "/manager/reports" },
                        // Đã thêm nút Quản lý thương hiệu vào đây
                        { label: "🏷️ Quản lý thương hiệu", href: "/manager/brands" },
                    ].map(link => (
                        <Link
                            key={link.href}
                            to={link.href}
                            className="px-4 py-2 bg-gray-100 hover:bg-blue-100 hover:text-blue-700 rounded-lg text-sm font-medium transition"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>

        </div>
    );
}