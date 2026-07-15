import { useEffect, useState, useMemo } from "react";
import userService from "../../services/userService";
import orderService from "../../services/orderService";
import productService from "../../services/productService";
import {
    LayoutDashboard, Package, FolderTree,
    ShoppingCart, Users, Tags,
    TrendingUp, Activity, DollarSign, Box, Truck
} from "lucide-react";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Ticket } from "lucide-react";
import VoucherManagePage from './VoucherManagePage';
import ProductList from './ProductList';
import CategoryList from './CategoryList';
import CustomerList from './CustomerList';
import BrandListPage from './BrandListPage';
import OrderList from './OrderList';
import ShipmentPage from './ShipmentPage';
import InventoryPage from './InventoryPage';

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState("dashboard");
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalUsers: 0,
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        lowStock: 0,
        totalCategories: 0,
        categoryData: [],
    });
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState([]);

    const monthChange = useMemo(() => {
        if (!revenueData || revenueData.length === 0) return { text: '—', cls: 'text-gray-400' };
        const now = new Date();
        const idx = now.getMonth(); // 0..11
        const prevIdx = idx === 0 ? 11 : idx - 1;
        const curr = Number(revenueData[idx]?.revenue || 0);
        const prev = Number(revenueData[prevIdx]?.revenue || 0);

        if (prev === 0) {
            if (curr === 0) return { text: '0%', cls: 'text-gray-400' };
            return { text: `+${(100).toFixed(1)}%`, cls: 'text-green-400' };
        }

        const change = ((curr - prev) / Math.abs(prev)) * 100;
        const sign = change >= 0 ? '+' : '';
        const cls = change > 0 ? 'text-green-400' : change < 0 ? 'text-red-400' : 'text-gray-400';
        return { text: `${sign}${change.toFixed(1)}%`, cls };
    }, [revenueData]);

    useEffect(() => {
        if (activeTab !== "dashboard") return;

        let isMounted = true;
        const fetchStats = async () => {
            try {
                let productsData = "—";
                let usersData = "—";
                let categoryDistribution = [];
                let ordersData = 0;
                let revenueDataNum = 0;
                let pendingData = 0;
                let revenueDataArr = [];

                try {
                    const [productsRes, ordersRes, usersRes] = await Promise.allSettled([
                        productService.getAll(),
                        orderService.getAllManager(),
                        userService.getAll()
                    ]);

                    if (productsRes.status === 'fulfilled' && Array.isArray(productsRes.value)) {
                        const products = productsRes.value;
                        productsData = products.length;

                        const categoryCount = {};
                        products.forEach((p) => {
                            const catName = p.categoryName || "Khác";
                            categoryCount[catName] = (categoryCount[catName] || 0) + 1;
                        });

                        const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#ec4899"];
                        categoryDistribution = Object.keys(categoryCount).map((key, index) => ({
                            name: key,
                            value: categoryCount[key],
                            color: COLORS[index % COLORS.length],
                        }));
                    }

                    if (ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value)) {
                        const orders = ordersRes.value;
                        ordersData = orders.filter(o => o.orderStatus !== 'cancelled').length;
                        revenueDataNum = orders.reduce((sum, order) => {
                            const isValid = ['paid', 'completed', 'delivered'].includes(order.orderStatus);
                            return isValid ? sum + Number(order.totalAmount || 0) : sum;
                        }, 0);
                        pendingData = orders.filter(o => ["pending", "paid"].includes(o.orderStatus)).length;

                        const currentYear = new Date().getFullYear();
                        const monthlyData = Array.from({ length: 12 }, (_, i) => ({
                            name: `T${i + 1}`,
                            revenue: 0,
                            previous: 0,
                        }));

                        orders.forEach((order) => {
                            if (!order.createdAt) return;
                            let d;
                            if (Array.isArray(order.createdAt)) {
                                const [year, month, day, hour, minute, second] = order.createdAt;
                                d = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
                            } else {
                                d = new Date(order.createdAt);
                            }
                            const year = d.getFullYear();
                            const monthIndex = d.getMonth();
                            const amount = Number(order.totalAmount || order.totalPrice || 0);

                            if (['paid', 'completed', 'delivered'].includes(order.orderStatus)) {
                                if (year === currentYear) {
                                    monthlyData[monthIndex].revenue += amount;
                                } else if (year === currentYear - 1) {
                                    monthlyData[monthIndex].previous += amount;
                                }
                            }
                        });

                        revenueDataArr = monthlyData;
                    }

                    if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
                        usersData = usersRes.value.length;
                    }
                } catch (error) {
                    console.error("Dashboard fetch error", error);
                }

                if (isMounted) {
                    setStats({
                        totalProducts: productsData,
                        totalUsers: usersData,
                        totalRevenue: revenueDataNum,
                        totalOrders: ordersData,
                        pendingOrders: pendingData,
                        lowStock: 0,
                        totalCategories: categoryDistribution.length || "—",
                        categoryData: categoryDistribution,
                    });
                    setRevenueData(revenueDataArr);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchStats();
        const intervalId = setInterval(fetchStats, 5000);
        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, [activeTab]);

    const quickLinks = [
        { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
        { id: "products", label: "Sản phẩm", icon: Package },
        { id: "categories", label: "Danh mục", icon: FolderTree },
        { id: "orders", label: "Đơn hàng", icon: ShoppingCart },
        { id: "shipments", label: "Vận chuyển", icon: Truck },
        { id: "customers", label: "Khách hàng", icon: Users },
        { id: "brands", label: "Thương hiệu", icon: Tags },
        { id: "vouchers", label: "Voucher", icon: Ticket },
        { id: "inventory", label: "Kho hàng", icon: Package },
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
        <div className="bg-[#050505] min-h-screen text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
            <div className="mb-8">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500">
                    Welcome back, Manager
                </h1>
                <p className="text-gray-400 mt-2 text-sm tracking-wide">Hệ thống quản lý nội bộ cửa hàng.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                <div className="lg:col-span-1 self-start">
                    <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl h-full min-h-[548px] sticky top-6">
                        <h3 className="text-gray-100 font-semibold mb-6 flex items-center uppercase tracking-widest text-xs">
                            <LayoutDashboard size={16} className="mr-3 text-gray-400" />
                            Menu Quản lý
                        </h3>
                        <div className="flex flex-col gap-2">
                            {quickLinks.map((link) => {
                                const Icon = link.icon;
                                const isActive = activeTab === link.id;
                                return (
                                    <button
                                        key={link.id}
                                        onClick={() => setActiveTab(link.id)}
                                        className={`group flex items-center py-2 px-3 rounded-xl transition-all duration-300 w-full text-left ${isActive
                                            ? "bg-white text-black shadow-lg"
                                            : "bg-transparent text-gray-400 hover:bg-[#1a1a1a] hover:text-white"
                                            }`}
                                    >
                                        <div className={`p-1.5 rounded-lg transition-colors ${isActive ? "text-black" : "text-gray-500 group-hover:text-white"}`}>
                                            <Icon size={18} />
                                        </div>
                                        <span className={`font-medium ml-2 ${isActive ? "text-black" : "text-gray-400 group-hover:text-white"}`}>
                                            {link.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6 min-h-[560px]">
                    {activeTab === 'dashboard' && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <DollarSign size={100} className="text-white" />
                                    </div>
                                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Tổng doanh thu</h3>
                                    <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                        <span className="text-4xl font-light text-white tracking-tight">{loading ? "..." : formatVND(stats.totalRevenue)}</span>
                                    </div>
                                    <div className="mt-4 flex items-center text-sm relative z-10">
                                        <TrendingUp size={16} className={`mr-2 ${monthChange.cls}`} />
                                        <span className={`${monthChange.cls} font-medium`}>{monthChange.text} so với tháng trước</span>
                                    </div>
                                </div>
                                <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <ShoppingCart size={100} className="text-white" />
                                    </div>
                                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Đơn hàng hợp lệ</h3>
                                    <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                        <span className="text-4xl font-light text-white tracking-tight">{loading ? "..." : stats.totalOrders}</span>
                                    </div>
                                    <div className="mt-4 flex items-center text-sm text-gray-400 relative z-10">
                                        <Activity size={16} className="mr-2 text-yellow-400" />
                                        <span>{stats.pendingOrders} đơn đang chờ xử lý</span>
                                    </div>
                                </div>
                                <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Users size={100} className="text-white" />
                                    </div>
                                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Khách hàng</h3>
                                    <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                        <span className="text-4xl font-light text-white tracking-tight">{loading ? "..." : stats.totalUsers}</span>
                                    </div>
                                    <div className="mt-4 flex items-center text-sm text-gray-400 relative z-10">
                                        <Users size={16} className="mr-2 text-blue-400" />
                                        <span>Đã đăng ký hệ thống</span>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl">
                                    <h3 className="text-gray-200 font-semibold mb-8 flex items-center text-sm uppercase tracking-widest">
                                        <Activity size={16} className="mr-3 text-gray-400" />
                                        Doanh thu & Đơn hàng
                                    </h3>
                                    <div className="h-64 w-full">
                                        {revenueData && revenueData.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={revenueData}>
                                                    <defs>
                                                        <linearGradient id="colorRevenueLuxury" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#ffffff" stopOpacity={0.2} />
                                                            <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                                                    <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                                    <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                                                    <Tooltip
                                                        contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                                                        itemStyle={{ color: '#fff' }}
                                                    />
                                                    <Area type="monotone" dataKey="revenue" stroke="#ffffff" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenueLuxury)" />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                                                Chưa có dữ liệu
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl">
                                    <h3 className="text-gray-200 font-semibold mb-8 flex items-center text-sm uppercase tracking-widest">
                                        <Box size={16} className="mr-3 text-gray-400" />
                                        Tỷ trọng Danh mục
                                    </h3>
                                    <div className="flex flex-col sm:flex-row items-center justify-between h-64">
                                        <div className="w-full sm:w-1/2 h-full">
                                            {stats.categoryData && stats.categoryData.length > 0 ? (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={stats.categoryData}
                                                            innerRadius={45}
                                                            outerRadius={80}
                                                            paddingAngle={2}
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
                                                            contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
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
                                            <div className="bg-[#050505] rounded-xl p-5 border border-gray-800">
                                                <p className="text-gray-500 text-xs uppercase tracking-widest font-semibold">Tổng sản phẩm</p>
                                                <p className="text-3xl font-light text-white mt-2">{loading ? "..." : stats.totalProducts}</p>
                                            </div>
                                            <div className="bg-[#050505] rounded-xl p-5 border border-gray-800">
                                                <p className="text-gray-500 text-xs uppercase tracking-widest font-semibold">Danh mục hiện có</p>
                                                <p className="text-3xl font-light text-gray-300 mt-2">{loading ? "..." : stats.totalCategories}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <div className={activeTab === 'products' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <ProductList />
                        </div>
                    </div>

                    <div className={activeTab === 'categories' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <CategoryList />
                        </div>
                    </div>

                    <div className={activeTab === 'brands' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <BrandListPage />
                        </div>
                    </div>

                    <div className={activeTab === 'customers' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <CustomerList />
                        </div>
                    </div>

                    <div className={activeTab === 'orders' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <OrderList />
                        </div>
                    </div>

                    <div className={activeTab === 'shipments' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <ShipmentPage />
                        </div>
                    </div>
                    <div className={activeTab === 'vouchers' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden border border-gray-800 p-2">
                            <VoucherManagePage />
                        </div>
                    </div>
                    
                    <div className={activeTab === 'inventory' ? "block" : "hidden"}>
                        <div className="bg-[#0f0f0f] text-gray-200 rounded-2xl shadow-2xl overflow-hidden min-h-[500px] border border-gray-800 p-2">
                            <InventoryPage />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}