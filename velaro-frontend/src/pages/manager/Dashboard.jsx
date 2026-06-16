import { useEffect, useState } from "react";
import api from "../../services/api";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";
import { Link } from "react-router-dom";
import {
    LayoutDashboard, Package, FolderTree,
    ShoppingCart, Users, FileText, Tags,
    TrendingUp, Activity, DollarSign, Box
} from "lucide-react";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

// Dữ liệu doanh thu vẫn tạm thời dùng mock vì Backend chưa có API thống kê theo tháng
const mockRevenueData = [
    { name: 'Tháng 1', revenue: 4000, orders: 240 },
    { name: 'Tháng 2', revenue: 3000, orders: 139 },
    { name: 'Tháng 3', revenue: 2000, orders: 980 },
    { name: 'Tháng 4', revenue: 2780, orders: 390 },
    { name: 'Tháng 5', revenue: 1890, orders: 480 },
    { name: 'Tháng 6', revenue: 2390, orders: 380 },
    { name: 'Tháng 7', revenue: 3490, orders: 430 },
];

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalProducts: null,
        totalUsers: null,
        totalRevenue: 128500000,
        totalOrders: 342,
        pendingOrders: 18,
        lowStock: 7,
        categoryData: [], // Lưu dữ liệu thực tế cho biểu đồ tròn
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchStats = async () => {
            try {
                let productsData = "—";
                let usersData = "—";
                let categoryDistribution = [];

                try {
                    const pRes = await api.get(API_ENDPOINTS.PRODUCTS);
                    if (pRes?.data && Array.isArray(pRes.data)) {
                        const products = pRes.data;
                        productsData = products.length;

                        // Tính toán tỷ trọng danh mục thực tế
                        const categoryCount = {};
                        products.forEach(p => {
                            const catName = p.categoryName || "Khác";
                            categoryCount[catName] = (categoryCount[catName] || 0) + 1;
                        });

                        // Màu xanh dương, trắng xám, v.v.
                        const COLORS = ['#3b82f6', '#94a3b8', '#60a5fa', '#cbd5e1', '#2563eb', '#e2e8f0'];
                        categoryDistribution = Object.keys(categoryCount).map((key, index) => ({
                            name: key,
                            value: categoryCount[key],
                            color: COLORS[index % COLORS.length]
                        }));
                    }
                } catch (e) {
                    console.error("Failed to fetch products", e);
                }

                try {
                    const uRes = await api.get(API_ENDPOINTS.USERS);
                    if (uRes?.data && Array.isArray(uRes.data)) {
                        usersData = uRes.data.length;
                    }
                } catch (e) {
                    console.error("Failed to fetch users", e);
                }

                if (isMounted) {
                    setStats(prev => ({
                        ...prev,
                        totalProducts: productsData,
                        totalUsers: usersData,
                        totalCategories: categoryDistribution.length || "—",
                        categoryData: categoryDistribution,
                    }));
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        fetchStats();
        return () => { isMounted = false; };
    }, []);

    const quickLinks = [
        { label: "Sản phẩm", href: "/manager/products", icon: Package },
        { label: "Danh mục", href: "/manager/categories", icon: FolderTree },
        { label: "Đơn hàng", href: "/manager/orders", icon: ShoppingCart },
        { label: "Khách hàng", href: "/manager/customers", icon: Users },
        { label: "Báo cáo", href: "/manager/reports", icon: FileText },
        { label: "Thương hiệu", href: "/manager/brands", icon: Tags },
    ];

    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
        if (percent === 0) return null;
        return (
            <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    return (
        <div className="bg-black min-h-screen text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-gray-300">
                    Welcome back, Manager
                </h1>
                <p className="text-gray-400 mt-2 text-sm">Tổng quan hoạt động kinh doanh và hiệu suất cửa hàng.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Main Content - Left/Center */}
                <div className="lg:col-span-3 space-y-6">

                    {/* Top Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <DollarSign size={80} className="text-blue-400" />
                            </div>
                            <h3 className="text-gray-400 text-sm font-medium">Tổng doanh thu</h3>
                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                <span className="text-3xl font-bold text-white">{formatVND(stats.totalRevenue)}</span>
                            </div>
                            <div className="mt-4 flex items-center text-sm text-gray-300 relative z-10">
                                <TrendingUp size={16} className="mr-1 text-green-400" />
                                <span>+12.5% so với tháng trước</span>
                            </div>
                        </div>

                        <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <ShoppingCart size={80} className="text-blue-400" />
                            </div>
                            <h3 className="text-gray-400 text-sm font-medium">Tổng đơn hàng</h3>
                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                <span className="text-3xl font-bold text-white">{stats.totalOrders}</span>
                                <span className="text-gray-500 text-sm">đơn</span>
                            </div>
                            <div className="mt-4 flex items-center text-sm text-gray-300 relative z-10">
                                <Activity size={16} className="mr-1 text-yellow-400" />
                                <span>{stats.pendingOrders} đơn đang chờ xử lý</span>
                            </div>
                        </div>

                        <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-colors">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Users size={80} className="text-blue-400" />
                            </div>
                            <h3 className="text-gray-400 text-sm font-medium">Khách hàng</h3>
                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                <span className="text-3xl font-bold text-white">{loading ? "..." : stats.totalUsers}</span>
                                <span className="text-gray-500 text-sm">tài khoản</span>
                            </div>
                            <div className="mt-4 flex items-center text-sm text-gray-300 relative z-10">
                                <Users size={16} className="mr-1 text-blue-400" />
                                <span>Đã đăng ký hệ thống</span>
                            </div>
                        </div>
                    </div>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Line Chart */}
                        <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl">
                            <h3 className="text-gray-300 font-semibold mb-6 flex items-center">
                                <Activity size={18} className="mr-2 text-blue-400" />
                                Doanh thu & Đơn hàng
                            </h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={mockRevenueData}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc' }}
                                            itemStyle={{ color: '#cbd5e1' }}
                                        />
                                        <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Pie Chart & Mini Stats */}
                        <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl">
                            <h3 className="text-gray-300 font-semibold mb-6 flex items-center">
                                <Box size={18} className="mr-2 text-blue-400" />
                                Tỷ trọng Danh mục
                            </h3>
                            <div className="flex flex-col sm:flex-row items-center justify-between h-64">
                                <div className="w-full sm:w-1/2 h-full">
                                    {stats.categoryData && stats.categoryData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={stats.categoryData}
                                                    innerRadius={40}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                    stroke="none"
                                                    labelLine={false}
                                                    label={renderCustomizedLabel}
                                                >
                                                    {stats.categoryData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f8fafc' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                                            Chưa có dữ liệu
                                        </div>
                                    )}
                                </div>
                                <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-4 pl-4">
                                    <div className="bg-black rounded-xl p-4 border border-gray-800">
                                        <p className="text-gray-400 text-xs uppercase tracking-wider">Tổng sản phẩm</p>
                                        <p className="text-2xl font-bold text-white mt-1">{loading ? "..." : stats.totalProducts}</p>
                                    </div>
                                    <div className="bg-black rounded-xl p-4 border border-gray-800">
                                        <p className="text-gray-400 text-xs uppercase tracking-wider">Danh mục hiện có</p>
                                        <p className="text-2xl font-bold text-blue-400 mt-1">{loading ? "..." : stats.totalCategories}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Right Sidebar - Quick Actions */}
                <div className="lg:col-span-1">
                    <div className="bg-[#0B192C]/90 backdrop-blur-md rounded-2xl p-6 border border-gray-800 shadow-xl h-full">
                        <h3 className="text-gray-300 font-semibold mb-6 flex items-center">
                            <LayoutDashboard size={18} className="mr-2 text-blue-400" />
                            Truy cập nhanh
                        </h3>
                        <div className="flex flex-col gap-3">
                            {quickLinks.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.href}
                                        to={link.href}
                                        className="group flex items-center justify-between p-4 bg-black rounded-xl border border-gray-800 hover:border-blue-500/50 hover:bg-[#0f172a] transition-all duration-300"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-[#0B192C] rounded-lg group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                                                <Icon size={18} />
                                            </div>
                                            <span className="text-gray-300 group-hover:text-white font-medium">{link.label}</span>
                                        </div>
                                        <div className="w-6 h-6 rounded-full bg-[#0B192C] flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                                            <svg className="w-3 h-3 text-gray-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Decorative element */}
                        <div className="mt-8 p-4 bg-gradient-to-br from-[#0B192C] to-black rounded-xl border border-gray-800 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                            <h4 className="text-gray-200 font-semibold">Cần trợ giúp?</h4>
                            <p className="text-gray-400 text-sm mt-1">Xem tài liệu hướng dẫn quản lý hệ thống.</p>
                            <button className="mt-3 text-xs bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-500 transition-colors">
                                Xem tài liệu
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}