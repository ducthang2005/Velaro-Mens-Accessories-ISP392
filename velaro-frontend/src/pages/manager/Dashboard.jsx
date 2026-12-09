import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import userService from "../../services/userService";
import orderService from "../../services/orderService";
import productService from "../../services/productService";
import {
    LayoutDashboard, Package, FolderTree,
    ShoppingCart, Users, Tags,
    TrendingUp, Activity, DollarSign, Box, Truck, RotateCcw, Layers,
    RefreshCw, Loader2, AlertCircle, Megaphone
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
import ReturnManagement from './ReturnManagement';
import ComboManagePage from './ComboManagePage';
import NotificationCampaignPage from './NotificationCampaignPage';

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export default function Dashboard() {
    const location = useLocation();

    // Đồng bộ tab từ URL endpoint
    const activeTab = useMemo(() => {
        const path = location.pathname.toLowerCase();
        if (path.includes("/manager/products")) return "products";
        if (path.includes("/manager/categories")) return "categories";
        if (path.includes("/manager/combos")) return "combos";
        if (path.includes("/manager/orders")) return "orders";
        if (path.includes("/manager/returns")) return "returns";
        if (path.includes("/manager/shipments")) return "shipments";
        if (path.includes("/manager/customers")) return "customers";
        if (path.includes("/manager/brands")) return "brands";
        if (path.includes("/manager/vouchers")) return "vouchers";
        if (path.includes("/manager/inventory")) return "inventory";
        if (path.includes("/manager/campaigns")) return "campaigns";
        return "dashboard";
    }, [location.pathname]);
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
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [fetchError, setFetchError] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [revenueData, setRevenueData] = useState([]);

    const hasLoadedOnceRef = useRef(false);
    const requestIdRef = useRef(0);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const monthChange = useMemo(() => {
        if (!revenueData || revenueData.length === 0) return { text: '—', cls: 'text-textSecondary' };
        const now = new Date();
        const idx = now.getMonth(); // 0..11
        const prevIdx = idx === 0 ? 11 : idx - 1;
        const curr = Number(revenueData[idx]?.revenue || 0);
        const prev = Number(revenueData[prevIdx]?.revenue || 0);

        if (prev === 0) {
            if (curr === 0) return { text: '0%', cls: 'text-textSecondary' };
            return { text: `+${(100).toFixed(1)}%`, cls: 'text-green-400' };
        }

        const change = ((curr - prev) / Math.abs(prev)) * 100;
        const sign = change >= 0 ? '+' : '';
        const cls = change > 0 ? 'text-green-400' : change < 0 ? 'text-red-400' : 'text-textSecondary';
        return { text: `${sign}${change.toFixed(1)}%`, cls };
    }, [revenueData]);

    const fetchStats = useCallback(async ({ forceSkeleton = false } = {}) => {
        const requestId = ++requestIdRef.current;
        const showSkeleton = forceSkeleton || !hasLoadedOnceRef.current;

        if (showSkeleton) {
            setLoading(true);
            setIsRefreshing(false);
        } else {
            setIsRefreshing(true);
        }
        setFetchError(false);

        try {
            let productsData = "—";
            let usersData = "—";
            let categoryDistribution = [];
            let ordersData = 0;
            let revenueDataNum = 0;
            let pendingData = 0;
            let revenueDataArr = [];
            let allRejected = false;

            try {
                const [productsRes, ordersRes, usersRes] = await Promise.allSettled([
                    productService.getAll(),
                    orderService.getAllManager(),
                    userService.getAll()
                ]);

                allRejected =
                    productsRes.status === "rejected" &&
                    ordersRes.status === "rejected" &&
                    usersRes.status === "rejected";

                if (productsRes.status === "fulfilled" && Array.isArray(productsRes.value)) {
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

                if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
                    const orders = ordersRes.value;
                    const currentYear = new Date().getFullYear();
                    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
                        name: `T${i + 1}`,
                        revenue: 0,
                        previous: 0,
                        ordersCount: 0,
                    }));

                    for (const order of orders) {
                        // Đơn hàng hợp lệ: loại trừ pending (chưa thanh toán), failed, cancelled, returning, returned
                        const validStatuses = ['paid', 'confirmed', 'shipping', 'delivered', 'completed'];
                        if (validStatuses.includes(order.orderStatus)) ordersData++;
                        if (["pending", "paid"].includes(order.orderStatus)) pendingData++;

                        // Tính doanh thu: tất cả đơn đã xác nhận thanh toán (trừ cancelled, failed, returned, returning)
                        const revenueStatuses = ['paid', 'confirmed', 'shipping', 'delivered', 'completed'];
                        if (revenueStatuses.includes(order.orderStatus)) {
                            const amount = Number(order.totalAmount || order.totalPrice || 0);
                            revenueDataNum += amount;

                            if (order.createdAt) {
                                let year, monthIndex;
                                if (Array.isArray(order.createdAt)) {
                                    year = order.createdAt[0];
                                    monthIndex = order.createdAt[1] - 1;
                                } else {
                                    const d = new Date(order.createdAt);
                                    year = d.getFullYear();
                                    monthIndex = d.getMonth();
                                }
                                if (year === currentYear && monthIndex >= 0 && monthIndex < 12) {
                                    monthlyData[monthIndex].revenue += amount;
                                    monthlyData[monthIndex].ordersCount += 1;
                                } else if (year === currentYear - 1 && monthIndex >= 0 && monthIndex < 12) {
                                    monthlyData[monthIndex].previous += amount;
                                }
                            }
                        }
                    }

                    revenueDataArr = monthlyData;
                }

                if (usersRes.status === "fulfilled" && Array.isArray(usersRes.value)) {
                    usersData = usersRes.value.length;
                }
            } catch (error) {
                console.error("Dashboard fetch error", error);
                allRejected = true;
            }

            if (!isMountedRef.current || requestId !== requestIdRef.current) return;

            if (allRejected) {
                if (!hasLoadedOnceRef.current) {
                    setFetchError(true);
                }
                return;
            }

            hasLoadedOnceRef.current = true;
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
            setLastUpdated(new Date());
        } finally {
            if (isMountedRef.current && requestId === requestIdRef.current) {
                setLoading(false);
                setIsRefreshing(false);
            }
        }
    }, []);

    useEffect(() => {
        if (activeTab !== "dashboard") return;
        fetchStats();
    }, [activeTab, fetchStats]);

    const quickLinks = [
        { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard, path: "/manager/dashboard" },
        { id: "products", label: "Sản phẩm", icon: Package, path: "/manager/products" },
        { id: "categories", label: "Danh mục", icon: FolderTree, path: "/manager/categories" },
        { id: "combos", label: "Combo / Bộ sưu tập", icon: Layers, path: "/manager/combos" },
        { id: "orders", label: "Đơn hàng", icon: ShoppingCart, path: "/manager/orders" },
        { id: "returns", label: "Trả hàng / Hoàn tiền", icon: RotateCcw, path: "/manager/returns" },
        { id: "shipments", label: "Vận chuyển", icon: Truck, path: "/manager/shipments" },
        { id: "customers", label: "Khách hàng", icon: Users, path: "/manager/customers" },
        { id: "brands", label: "Thương hiệu", icon: Tags, path: "/manager/brands" },
        { id: "vouchers", label: "Voucher", icon: Ticket, path: "/manager/vouchers" },
        { id: "inventory", label: "Kho hàng", icon: Package, path: "/manager/inventory" },
        { id: "campaigns", label: "Chiến dịch thông báo", icon: Megaphone, path: "/manager/campaigns" },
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

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-secondary border border-borderColor rounded-lg p-3 shadow-lg">
                    <p className="text-textPrimary font-bold mb-2 border-b border-borderColor pb-1">{label}</p>
                    <p className="text-textSecondary text-sm mb-1">
                        Doanh thu: <span className="font-semibold text-textPrimary">{formatVND(data.revenue)}</span>
                    </p>
                    <p className="text-textSecondary text-sm">
                        Đơn hàng: <span className="font-semibold text-textPrimary">{data.ordersCount}</span>
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="bg-primary min-h-screen text-textPrimary p-4 sm:p-6 lg:p-8 font-sans">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-textPrimary via-textSecondary to-textMuted">
                        Bảng điều khiển Quản lý
                    </h1>
                    <p className="text-textSecondary mt-2 text-sm tracking-wide">Hệ thống quản lý nội bộ cửa hàng.</p>
                </div>

                {activeTab === "dashboard" && (
                    <div className="flex flex-wrap items-center gap-3">
                        {loading || isRefreshing ? (
                            <span className="inline-flex items-center gap-2 rounded-full border border-accentGold/30 bg-accentGold/10 px-3 py-1.5 text-xs font-medium text-accentGold">
                                <Loader2 size={14} className="animate-spin" />
                                <span>{loading ? "Đang tải dữ liệu..." : "Đang đồng bộ dữ liệu mới..."}</span>
                            </span>
                        ) : lastUpdated ? (
                            <span className="text-xs text-textMuted">
                                Cập nhật lúc {lastUpdated.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                            </span>
                        ) : null}

                        <button
                            type="button"
                            onClick={() => fetchStats()}
                            disabled={loading || isRefreshing}
                            className="inline-flex items-center gap-2 rounded-xl border border-borderColor bg-secondary px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-sm transition-colors hover:border-accentGold hover:text-accentGold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                        >
                            <RefreshCw size={14} className={loading || isRefreshing ? "animate-spin text-accentGold" : ""} />
                            <span>{loading ? "Đang tải..." : isRefreshing ? "Đang làm mới..." : "Làm mới"}</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                <div className="lg:col-span-1 self-start">
                    <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl h-full min-h-[548px] sticky top-6">
                        <h3 className="text-textPrimary font-semibold mb-6 flex items-center uppercase tracking-widest text-xs">
                            <LayoutDashboard size={16} className="mr-3 text-textSecondary" />
                            Menu Quản lý
                        </h3>
                        <div className="flex flex-col gap-2">
                            {quickLinks.map((link) => {
                                const Icon = link.icon;
                                const isActive = activeTab === link.id;
                                return (
                                    <Link
                                        key={link.id}
                                        to={link.path}
                                        className={`group flex items-center py-2 px-3 rounded-xl transition-all duration-300 w-full text-left ${isActive
                                            ? "bg-textPrimary text-primary shadow-lg font-semibold"
                                            : "bg-transparent text-textSecondary hover:bg-tertiary hover:text-textPrimary"
                                            }`}
                                    >
                                        <div className={`p-1.5 rounded-lg transition-colors ${isActive ? "text-primary" : "text-textMuted group-hover:text-textPrimary"}`}>
                                            <Icon size={18} />
                                        </div>
                                        <span className={`font-medium ml-2 ${isActive ? "text-primary" : "text-textSecondary group-hover:text-textPrimary"}`}>
                                            {link.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6 min-h-[560px]">
                    {activeTab === 'dashboard' && (
                        <>
                            {(loading || isRefreshing) && (
                                <div className="flex items-center gap-2.5 rounded-xl border border-accentGold/25 bg-secondary px-4 py-2.5 text-xs text-textSecondary shadow-sm">
                                    <Loader2 size={15} className="shrink-0 animate-spin text-accentGold" />
                                    <span>
                                        {loading
                                            ? "Đang tải số liệu doanh thu, đơn hàng và danh mục từ máy chủ. Vui lòng đợi trong giây lát..."
                                            : "Đang làm mới dữ liệu thống kê mới nhất..."}
                                    </span>
                                </div>
                            )}

                            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-6 transition-opacity duration-200 ${isRefreshing ? "opacity-70" : "opacity-100"}`}>
                                <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <DollarSign size={100} className="text-textPrimary" />
                                    </div>
                                    <h3 className="text-textSecondary text-xs font-semibold uppercase tracking-widest">Tổng doanh thu</h3>
                                    {loading ? (
                                        <div className="mt-4 space-y-3 animate-pulse relative z-10">
                                            <div className="h-10 w-36 rounded-lg bg-tertiary" />
                                            <div className="h-4 w-40 rounded bg-tertiary" />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                                <span className="text-4xl font-light text-textPrimary tracking-tight">{formatVND(stats.totalRevenue)}</span>
                                            </div>
                                            <div className="mt-4 flex items-center text-sm relative z-10">
                                                <TrendingUp size={16} className={`mr-2 ${monthChange.cls}`} />
                                                <span className={`${monthChange.cls} font-medium`}>{monthChange.text} so với tháng trước</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <ShoppingCart size={100} className="text-textPrimary" />
                                    </div>
                                    <h3 className="text-textSecondary text-xs font-semibold uppercase tracking-widest">Đơn hàng hợp lệ</h3>
                                    {loading ? (
                                        <div className="mt-4 space-y-3 animate-pulse relative z-10">
                                            <div className="h-10 w-24 rounded-lg bg-tertiary" />
                                            <div className="h-4 w-44 rounded bg-tertiary" />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                                <span className="text-4xl font-light text-textPrimary tracking-tight">{stats.totalOrders}</span>
                                            </div>
                                            <div className="mt-4 flex items-center text-sm text-textSecondary relative z-10">
                                                <Activity size={16} className="mr-2 text-yellow-400" />
                                                <span>{stats.pendingOrders} đơn đang chờ xử lý</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Users size={100} className="text-textPrimary" />
                                    </div>
                                    <h3 className="text-textSecondary text-xs font-semibold uppercase tracking-widest">Khách hàng</h3>
                                    {loading ? (
                                        <div className="mt-4 space-y-3 animate-pulse relative z-10">
                                            <div className="h-10 w-24 rounded-lg bg-tertiary" />
                                            <div className="h-4 w-36 rounded bg-tertiary" />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mt-4 flex items-baseline gap-2 relative z-10">
                                                <span className="text-4xl font-light text-textPrimary tracking-tight">{stats.totalUsers}</span>
                                            </div>
                                            <div className="mt-4 flex items-center text-sm text-textSecondary relative z-10">
                                                <Users size={16} className="mr-2 text-blue-400" />
                                                <span>Đã đăng ký hệ thống</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl">
                                    <h3 className="text-textPrimary font-semibold mb-8 flex items-center text-sm uppercase tracking-widest">
                                        <Activity size={16} className="mr-3 text-textSecondary" />
                                        Doanh thu & Đơn hàng
                                    </h3>
                                    <div className={`h-64 w-full transition-opacity duration-200 ${isRefreshing ? "opacity-65" : "opacity-100"}`}>
                                        {loading ? (
                                            <div className="relative flex h-full w-full flex-col justify-end rounded-xl border border-borderColor/60 bg-primary/40 p-4">
                                                <div className="flex h-36 items-end justify-between gap-2.5 animate-pulse">
                                                    <div className="h-14 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-24 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-18 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-28 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-20 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-32 flex-1 rounded-t-md bg-tertiary" />
                                                    <div className="h-24 flex-1 rounded-t-md bg-tertiary" />
                                                </div>
                                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs font-medium text-textSecondary">
                                                    <Loader2 size={20} className="animate-spin text-accentGold" />
                                                    <span>Đang tải dữ liệu doanh thu...</span>
                                                </div>
                                            </div>
                                        ) : fetchError && (!revenueData || revenueData.length === 0) ? (
                                            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                                                <AlertCircle size={24} className="text-red-400" />
                                                <p className="text-sm text-textSecondary">Không thể tải dữ liệu doanh thu.</p>
                                                <button
                                                    type="button"
                                                    onClick={() => fetchStats({ forceSkeleton: true })}
                                                    className="rounded-lg border border-borderColor bg-primary px-3 py-1.5 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold cursor-pointer"
                                                >
                                                    Thử lại
                                                </button>
                                            </div>
                                        ) : revenueData && revenueData.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={revenueData}>
                                                    <defs>
                                                        <linearGradient id="colorRevenueLuxury" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="var(--text-primary)" stopOpacity={0.2} />
                                                            <stop offset="95%" stopColor="var(--text-primary)" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                                    <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Area type="monotone" dataKey="revenue" stroke="var(--text-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenueLuxury)" />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-textMuted text-sm">
                                                Chưa có dữ liệu
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl">
                                    <h3 className="text-textPrimary font-semibold mb-8 flex items-center text-sm uppercase tracking-widest">
                                        <Box size={16} className="mr-3 text-textSecondary" />
                                        Tỷ trọng Danh mục
                                    </h3>
                                    <div className={`flex flex-col sm:flex-row items-center justify-between h-64 transition-opacity duration-200 ${isRefreshing ? "opacity-65" : "opacity-100"}`}>
                                        <div className="w-full sm:w-1/2 h-full">
                                            {loading ? (
                                                <div className="relative flex h-full w-full items-center justify-center">
                                                    <div className="h-36 w-36 rounded-full border-[14px] border-tertiary animate-pulse" />
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-xs font-medium text-textSecondary px-4">
                                                        <Loader2 size={20} className="animate-spin text-accentGold" />
                                                        <span>Đang tải tỷ trọng danh mục...</span>
                                                    </div>
                                                </div>
                                            ) : fetchError && (!stats.categoryData || stats.categoryData.length === 0) ? (
                                                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                                                    <AlertCircle size={24} className="text-red-400" />
                                                    <p className="text-sm text-textSecondary">Không thể tải dữ liệu danh mục.</p>
                                                    <button
                                                        type="button"
                                                        onClick={() => fetchStats({ forceSkeleton: true })}
                                                        className="rounded-lg border border-borderColor bg-primary px-3 py-1.5 text-xs font-semibold text-textPrimary hover:border-accentGold hover:text-accentGold cursor-pointer"
                                                    >
                                                        Thử lại
                                                    </button>
                                                </div>
                                            ) : stats.categoryData && stats.categoryData.length > 0 ? (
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
                                                            contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                                        />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-textMuted text-sm">
                                                    Chưa có dữ liệu
                                                </div>
                                            )}
                                        </div>
                                        <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-4 pl-4">
                                            <div className="bg-primary rounded-xl p-5 border border-borderColor">
                                                <p className="text-textMuted text-xs uppercase tracking-widest font-semibold">Tổng sản phẩm</p>
                                                {loading ? (
                                                    <div className="h-9 w-16 rounded-lg bg-tertiary animate-pulse mt-2" />
                                                ) : (
                                                    <p className="text-3xl font-light text-textPrimary mt-2">{stats.totalProducts}</p>
                                                )}
                                            </div>
                                            <div className="bg-primary rounded-xl p-5 border border-borderColor">
                                                <p className="text-textMuted text-xs uppercase tracking-widest font-semibold">Danh mục hiện có</p>
                                                {loading ? (
                                                    <div className="h-9 w-16 rounded-lg bg-tertiary animate-pulse mt-2" />
                                                ) : (
                                                    <p className="text-3xl font-light text-textSecondary mt-2">{stats.totalCategories}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <div className={activeTab === 'products' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <ProductList isActive={activeTab === 'products'} />
                        </div>
                    </div>

                    <div className={activeTab === 'categories' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <CategoryList isActive={activeTab === 'categories'} />
                        </div>
                    </div>

                    <div className={activeTab === 'combos' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <ComboManagePage isActive={activeTab === 'combos'} />
                        </div>
                    </div>

                    <div className={activeTab === 'brands' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <BrandListPage />
                        </div>
                    </div>

                    <div className={activeTab === 'customers' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <CustomerList />
                        </div>
                    </div>

                    <div className={activeTab === 'orders' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <OrderList />
                        </div>
                    </div>

                    <div className={activeTab === 'returns' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <ReturnManagement />
                        </div>
                    </div>

                    <div className={activeTab === 'shipments' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <ShipmentPage />
                        </div>
                    </div>
                    <div className={activeTab === 'vouchers' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden border border-borderColor p-2">
                            <VoucherManagePage />
                        </div>
                    </div>

                    <div className={activeTab === 'inventory' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden min-h-[500px] border border-borderColor p-2">
                            <InventoryPage isActive={activeTab === 'inventory'} />
                        </div>
                    </div>

                    <div className={activeTab === 'campaigns' ? "block" : "hidden"}>
                        <div className="bg-secondary text-textPrimary rounded-2xl shadow-2xl overflow-hidden min-h-[500px] border border-borderColor p-2">
                            <NotificationCampaignPage isActive={activeTab === 'campaigns'} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}