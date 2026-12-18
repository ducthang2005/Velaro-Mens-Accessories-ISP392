import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Loader2, Plus, RefreshCw } from "lucide-react";
import userService from "../../services/userService";
import orderService from "../../services/orderService";
import productService from "../../services/productService";
import inventoryService from "../../services/inventoryService";
import returnService from "../../services/returnService";
import { ROUTES } from "../../constants/routes";
import { useManagerShell } from "../../context/ManagerShellContext";
import {
    buildChartSeries,
    buildTopCategories,
    computeDashboardMetrics,
    getLowStockItems,
    getRecentOrders,
    getSpotlightProducts,
} from "../../utils/managerDashboardAnalytics";
import ActionNeededStrip from "../../components/manager/dashboard/ActionNeededStrip";
import KpiCardsRow from "../../components/manager/dashboard/KpiCardsRow";
import RevenueOrdersChart from "../../components/manager/dashboard/RevenueOrdersChart";
import CategoryBreakdownCard from "../../components/manager/dashboard/CategoryBreakdownCard";
import RecentOrdersCard from "../../components/manager/dashboard/RecentOrdersCard";
import InventorySpotlightCard from "../../components/manager/dashboard/InventorySpotlightCard";
import VoucherManagePage from "./VoucherManagePage";
import ProductList from "./ProductList";
import CategoryList from "./CategoryList";
import CustomerList from "./CustomerList";
import BrandListPage from "./BrandListPage";
import OrderList from "./OrderList";
import ShipmentPage from "./ShipmentPage";
import InventoryPage from "./InventoryPage";
import ReturnManagement from "./ReturnManagement";
import ComboManagePage from "./ComboManagePage";
import NotificationCampaignPage from "./NotificationCampaignPage";

const TIME_RANGES = [
    { key: "7d", label: "7 ngày" },
    { key: "30d", label: "30 ngày" },
    { key: "year", label: `Năm ${new Date().getFullYear()}` },
];

const REQUEST_TIMEOUT_MS = 12000;

function withTimeout(promise, ms = REQUEST_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error("Request timeout"));
        }, ms);

        Promise.resolve(promise).then(
            (value) => {
                clearTimeout(timer);
                resolve(value);
            },
            (err) => {
                clearTimeout(timer);
                reject(err);
            }
        );
    });
}

function toArray(value) {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.content)) return value.content;
    return [];
}

export default function Dashboard() {
    const location = useLocation();
    const { setBadgeCounts } = useManagerShell();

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

    const [range, setRange] = useState("year");
    const [visitedTabs, setVisitedTabs] = useState(() => [activeTab]);
    if (!visitedTabs.includes(activeTab)) {
        setVisitedTabs((prev) => (prev.includes(activeTab) ? prev : [...prev, activeTab]));
    }
    const [rawData, setRawData] = useState({
        orders: [],
        products: [],
        users: [],
        inventories: [],
        returns: [],
    });
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [fetchError, setFetchError] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [refreshTick, setRefreshTick] = useState(0);

    const hasLoadedOnceRef = useRef(false);

    useEffect(() => {
        if (activeTab !== "dashboard") return;

        let cancelled = false;

        const loadDashboardStats = async () => {
            try {
                const [productsRes, ordersRes, usersRes, inventoriesRes, returnsRes] =
                    await Promise.allSettled([
                        withTimeout(productService.getAll(), REQUEST_TIMEOUT_MS),
                        withTimeout(orderService.getAllManager(), REQUEST_TIMEOUT_MS),
                        withTimeout(userService.getAll(), REQUEST_TIMEOUT_MS),
                        withTimeout(inventoryService.getAllInventories(), REQUEST_TIMEOUT_MS),
                        withTimeout(returnService.getAllStaffReturns(), REQUEST_TIMEOUT_MS),
                    ]);

                if (cancelled) return;

                const allRejected =
                    productsRes.status === "rejected" &&
                    ordersRes.status === "rejected" &&
                    usersRes.status === "rejected" &&
                    inventoriesRes.status === "rejected" &&
                    returnsRes.status === "rejected";

                if (allRejected) {
                    if (!hasLoadedOnceRef.current) {
                        setFetchError(true);
                    }
                    return;
                }

                const nextProducts =
                    productsRes.status === "fulfilled" ? toArray(productsRes.value) : [];
                const nextOrders =
                    ordersRes.status === "fulfilled" ? toArray(ordersRes.value) : [];
                const nextUsers =
                    usersRes.status === "fulfilled" ? toArray(usersRes.value) : [];
                const nextInventories =
                    inventoriesRes.status === "fulfilled" ? toArray(inventoriesRes.value) : [];
                const nextReturns =
                    returnsRes.status === "fulfilled" ? toArray(returnsRes.value) : [];

                hasLoadedOnceRef.current = true;
                setFetchError(false);
                setRawData({
                    products: nextProducts,
                    orders: nextOrders,
                    users: nextUsers,
                    inventories: nextInventories,
                    returns: nextReturns,
                });
                setLastUpdated(new Date());

                const summary = computeDashboardMetrics({
                    orders: nextOrders,
                    users: nextUsers,
                    returns: nextReturns,
                    inventories: nextInventories,
                    range: "year",
                });
                setBadgeCounts({
                    pendingOrders: summary.pendingOrdersBacklog,
                    pendingReturns: summary.pendingReturnsCount,
                    lowStockCount: summary.lowStockCount,
                });
            } catch (error) {
                console.error("Dashboard fetch error", error);
                if (!cancelled && !hasLoadedOnceRef.current) {
                    setFetchError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                    setIsRefreshing(false);
                }
            }
        };

        void loadDashboardStats();

        return () => {
            cancelled = true;
        };
    }, [activeTab, refreshTick, setBadgeCounts]);

    const handleRefresh = () => {
        if (loading || isRefreshing) return;
        setFetchError(false);
        if (hasLoadedOnceRef.current) {
            setIsRefreshing(true);
        } else {
            setLoading(true);
        }
        setRefreshTick((tick) => tick + 1);
    };

    const handleRetry = () => {
        setFetchError(false);
        setLoading(true);
        setIsRefreshing(false);
        setRefreshTick((tick) => tick + 1);
    };

    const metrics = useMemo(
        () =>
            computeDashboardMetrics({
                orders: rawData.orders,
                users: rawData.users,
                returns: rawData.returns,
                inventories: rawData.inventories,
                range,
            }),
        [rawData, range]
    );

    const chartData = useMemo(
        () => buildChartSeries(rawData.orders, range),
        [rawData.orders, range]
    );

    const categoryBreakdown = useMemo(
        () => buildTopCategories(rawData.products, 5),
        [rawData.products]
    );

    const recentOrders = useMemo(
        () => getRecentOrders(rawData.orders, 5),
        [rawData.orders]
    );

    const lowStockItems = useMemo(
        () => getLowStockItems(rawData.inventories, 5, 5),
        [rawData.inventories]
    );

    const spotlightProducts = useMemo(
        () => getSpotlightProducts(rawData.products, 5),
        [rawData.products]
    );

    return (
        <div className="space-y-6">
            {activeTab === "dashboard" && (
                <>
                    {/* Overview Header */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-textPrimary sm:text-[28px]">
                                Tổng quan kinh doanh
                            </h1>
                            <p className="mt-1 text-xs text-textMuted sm:text-sm">
                                {lastUpdated
                                    ? `Cập nhật lúc ${lastUpdated.toLocaleTimeString("vi-VN", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          second: "2-digit",
                                      })} · Velaro Men's Accessories`
                                    : "Theo dõi vận hành và doanh thu cửa hàng Velaro."}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Timeframe Segmented Control */}
                            <div className="inline-flex rounded-xl border border-borderColor bg-white p-1 text-xs shadow-xs dark:bg-[#1a1a1a]">
                                {TIME_RANGES.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => setRange(item.key)}
                                        className={`rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                                            range === item.key
                                                ? "bg-textPrimary text-primary shadow-xs"
                                                : "text-textSecondary hover:text-textPrimary"
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={handleRefresh}
                                disabled={loading || isRefreshing}
                                title="Làm mới số liệu"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                            >
                                <RefreshCw
                                    size={14}
                                    className={loading || isRefreshing ? "animate-spin text-accentGold" : ""}
                                />
                                <span className="hidden sm:inline">
                                    {loading ? "Đang tải..." : isRefreshing ? "Đang đồng bộ..." : "Làm mới"}
                                </span>
                            </button>

                            <Link
                                to={`${ROUTES.MANAGER_PRODUCTS}?action=create`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-textPrimary px-3.5 py-2 text-xs font-semibold text-primary shadow-xs transition-opacity hover:opacity-90"
                            >
                                <Plus size={14} />
                                <span>Thêm sản phẩm</span>
                            </Link>
                        </div>
                    </div>

                    {(loading || isRefreshing) && (
                        <div className="flex items-center gap-2 rounded-xl border border-accentGold/30 bg-accentGold/10 px-3.5 py-2 text-xs font-medium text-accentGold">
                            <Loader2 size={14} className="shrink-0 animate-spin" />
                            <span>
                                {loading
                                    ? "Đang tổng hợp dữ liệu doanh thu, đơn hàng, hoàn trả và tồn kho..."
                                    : "Đang đồng bộ số liệu mới nhất..."}
                            </span>
                        </div>
                    )}

                    {/* Actionable Strip */}
                    <ActionNeededStrip
                        pendingOrders={metrics.pendingOrdersBacklog}
                        pendingReturns={metrics.pendingReturnsCount}
                        lowStockCount={metrics.lowStockCount}
                        loading={loading}
                    />

                    {/* 4 Retail KPI Cards */}
                    <KpiCardsRow
                        metrics={metrics}
                        loading={loading}
                        isRefreshing={isRefreshing}
                    />

                    {/* Middle Analytics Row */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-8">
                            <RevenueOrdersChart
                                data={chartData}
                                range={range}
                                loading={loading}
                                isRefreshing={isRefreshing}
                                fetchError={fetchError}
                                onRetry={handleRetry}
                            />
                        </div>
                        <div className="lg:col-span-4">
                            <CategoryBreakdownCard
                                breakdown={categoryBreakdown}
                                loading={loading}
                                isRefreshing={isRefreshing}
                            />
                        </div>
                    </div>

                    {/* Bottom Operations Row */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-7">
                            <RecentOrdersCard
                                orders={recentOrders}
                                loading={loading}
                            />
                        </div>
                        <div className="lg:col-span-5">
                            <InventorySpotlightCard
                                lowStockItems={lowStockItems}
                                spotlightProducts={spotlightProducts}
                                loading={loading}
                            />
                        </div>
                    </div>
                </>
            )}

            {/* Lazy-mount each sub-page on first visit, then keep cached in DOM for instant switching */}
            {visitedTabs.includes("products") && (
                <div className={activeTab === "products" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <ProductList isActive={activeTab === "products"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("categories") && (
                <div className={activeTab === "categories" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <CategoryList isActive={activeTab === "categories"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("combos") && (
                <div className={activeTab === "combos" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <ComboManagePage isActive={activeTab === "combos"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("brands") && (
                <div className={activeTab === "brands" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <BrandListPage />
                    </div>
                </div>
            )}

            {visitedTabs.includes("customers") && (
                <div className={activeTab === "customers" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <CustomerList />
                    </div>
                </div>
            )}

            {visitedTabs.includes("orders") && (
                <div className={activeTab === "orders" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <OrderList isActive={activeTab === "orders"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("returns") && (
                <div className={activeTab === "returns" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <ReturnManagement isActive={activeTab === "returns"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("shipments") && (
                <div className={activeTab === "shipments" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <ShipmentPage />
                    </div>
                </div>
            )}

            {visitedTabs.includes("vouchers") && (
                <div className={activeTab === "vouchers" ? "block" : "hidden"}>
                    <div className="overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <VoucherManagePage />
                    </div>
                </div>
            )}

            {visitedTabs.includes("inventory") && (
                <div className={activeTab === "inventory" ? "block" : "hidden"}>
                    <div className="min-h-[500px] overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <InventoryPage isActive={activeTab === "inventory"} />
                    </div>
                </div>
            )}

            {visitedTabs.includes("campaigns") && (
                <div className={activeTab === "campaigns" ? "block" : "hidden"}>
                    <div className="min-h-[500px] overflow-hidden rounded-2xl border border-borderColor bg-white text-textPrimary shadow-xs dark:bg-[#1a1a1a]">
                        <NotificationCampaignPage isActive={activeTab === "campaigns"} />
                    </div>
                </div>
            )}
        </div>
    );
}
