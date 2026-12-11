import React, { useState, useEffect, useMemo } from 'react';
import orderService from "../../services/orderService";
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PATHS } from "../../constants/paths";
import { ORDER_FILTER_TABS, getOrderStatusMeta, matchesOrderFilterTab } from "../../constants/orderStatus";
import ReturnRequestModal from '../../components/order/ReturnRequestModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import OrderItemThumbnail from '../../components/order/OrderItemThumbnail';
import { OrderListSkeleton } from '../../components/common/VelaroLoader';
import { toast } from 'react-toastify';

const OrderPage = () => {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTabParam = searchParams.get('status');
    const initialTab = ORDER_FILTER_TABS.some((t) => t.key === initialTabParam) ? initialTabParam : 'all';

    const justPaidOrderCode = location.state?.justPaidOrderCode;
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date().getTime());
    const [activeTab, setActiveTab] = useState(initialTab);
    const [searchQuery, setSearchQuery] = useState('');
    const [returnModalOrder, setReturnModalOrder] = useState(null);
    const [cancelModalData, setCancelModalData] = useState({ isOpen: false, orderId: null, orderCode: '' });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const tabCounts = useMemo(() => {
        const counts = {};
        for (const tab of ORDER_FILTER_TABS) {
            counts[tab.key] = tab.key === 'all'
                ? orders.length
                : orders.filter((o) => matchesOrderFilterTab(o.orderStatus, tab.key)).length;
        }
        return counts;
    }, [orders]);

    const filteredOrders = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return orders.filter((order) => {
            if (!matchesOrderFilterTab(order.orderStatus, activeTab)) return false;
            if (!q) return true;
            const codeMatch = (order.orderCode || '').toLowerCase().includes(q);
            const items = order.items || order.orderItems || [];
            const itemMatch = items.some((item) => (item.productName || '').toLowerCase().includes(q));
            return codeMatch || itemMatch;
        });
    }, [orders, activeTab, searchQuery]);

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        setCurrentPage(1);
        const nextParams = new URLSearchParams(searchParams);
        if (tabKey === 'all') {
            nextParams.delete('status');
        } else {
            nextParams.set('status', tabKey);
        }
        setSearchParams(nextParams, { replace: true });
    };

    const handleSearchChange = (value) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date().getTime());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await orderService.getAll();
            if (justPaidOrderCode) {
                const updated = (data || []).map(o => {
                    if (o.orderCode === justPaidOrderCode && o.orderStatus === 'pending') {
                        return { ...o, orderStatus: 'paid' };
                    }
                    return o;
                });
                setOrders(updated);
            } else {
                setOrders(data || []);
            }
        } catch (err) {
            console.error("Lỗi lấy danh sách đơn hàng:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        let syncTimeout;
        if (justPaidOrderCode) {
            syncTimeout = setTimeout(fetchOrders, 1500);
        }

        const interval = setInterval(fetchOrders, 5000);
        return () => {
            clearInterval(interval);
            if (syncTimeout) clearTimeout(syncTimeout);
        };
    }, []);

    const handleCancelOrder = async () => {
        if (!cancelModalData.orderId) return;
        
        try {
            await orderService.cancelOrder(cancelModalData.orderId);
            toast.success(`Đơn hàng ${cancelModalData.orderCode} đã được hủy thành công.`);
            fetchOrders();
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data || 'Hủy đơn hàng thất bại.';
            toast.error(msg);
        } finally {
            setCancelModalData({ isOpen: false, orderId: null, orderCode: '' });
        }
    };

    const openCancelModal = (orderId, orderCode) => {
        setCancelModalData({ isOpen: true, orderId, orderCode });
    };

    const renderTimer = (order) => {
        if (order.orderStatus !== 'pending' || order.paymentMethod === 'COD') return null;

        const expireTime = new Date(order.createdAt).getTime() + 15 * 60 * 1000;
        const diff = expireTime - currentTime;

        if (diff <= 0) {
            return <span className="text-[10px] text-gray-500 italic block mt-0.5">(Hết hạn)</span>;
        }

        const totalSeconds = Math.floor(diff / 1000);
        const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');

        return (
            <span className="font-mono text-[11px] text-red-400 block mt-0.5 animate-pulse">
                Chờ thanh toán ({m}:{s})
            </span>
        );
    };

    if (loading) return <OrderListSkeleton />;

    return (
        <div className="bg-primary min-h-screen text-textPrimary font-sans antialiased selection:bg-[#c2a45a]/30">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

                {/* Header */}
                <h1 className="text-2xl sm:text-4xl font-luxury text-textPrimary mb-3 sm:mb-6 leading-tight tracking-normal">
                    Lịch sử Đơn hàng
                </h1>
                <p className="text-textSecondary mb-6 sm:mb-10 text-xs sm:text-[14px]">
                    Danh sách các đơn hàng bạn đã đặt trên hệ thống của Velaro.
                </p>

                {orders.length === 0 ? (
                    <div className="text-center text-textMuted py-16 border border-borderColor rounded-lg bg-secondary">
                        Bạn chưa có đơn hàng nào.
                    </div>
                ) : (
                    <>
                        {/* Status Filter Tabs (Velaro Order Lifecycle) */}
                        <div className="bg-secondary/60 border border-borderColor rounded-t-lg overflow-hidden mb-4">
                            <div className="flex items-center overflow-x-auto no-scrollbar border-b border-borderColor">
                                {ORDER_FILTER_TABS.map((tab) => {
                                    const isActive = activeTab === tab.key;
                                    const count = tabCounts[tab.key] || 0;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => handleTabChange(tab.key)}
                                            className={`relative px-4 py-3.5 text-xs sm:text-sm whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 ${isActive
                                                ? "text-[#c2a45a] font-semibold border-b-2 border-[#c2a45a] bg-primary/50"
                                                : "text-textSecondary hover:text-textPrimary"
                                                }`}
                                        >
                                            <span>{tab.label}</span>
                                            {count > 0 && (
                                                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${isActive
                                                    ? "bg-[#c2a45a]/15 text-[#c2a45a]"
                                                    : "bg-tertiary text-textSecondary"
                                                    }`}>
                                                    {count}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Quick Search Input */}
                            <div className="p-3 bg-primary/40 flex items-center gap-2.5">
                                <Search className="w-4 h-4 text-textMuted shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    placeholder="Tìm kiếm theo mã đơn hàng (VLR-...) hoặc tên sản phẩm..."
                                    className="w-full bg-transparent text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => handleSearchChange('')}
                                        className="text-textMuted hover:text-textPrimary p-1 transition-colors"
                                        aria-label="Xóa từ khóa tìm kiếm"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {filteredOrders.length === 0 ? (
                            <div className="text-center py-14 px-4 border border-borderColor rounded-lg bg-secondary/50">
                                <p className="text-sm text-textSecondary mb-4">
                                    Không tìm thấy đơn hàng nào phù hợp{searchQuery.trim() ? ` với từ khóa "${searchQuery.trim()}"` : " ở trạng thái này"}.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleTabChange('all');
                                        handleSearchChange('');
                                    }}
                                    className="px-4 py-2 rounded-lg text-xs font-medium border border-[#c2a45a]/50 text-[#c2a45a] hover:bg-[#c2a45a]/10 transition-colors"
                                >
                                    Xem tất cả đơn hàng
                                </button>
                            </div>
                        ) : (
                            <>
                            {/* Order Cards (Responsive Desktop & Mobile) */}
                            <div className="space-y-4">
                                {currentOrders.map((order) => {
                                    const normalizedStatus = (order.orderStatus || '').toLowerCase();
                                    const orderItems = order.items || order.orderItems || [];
                                    const visibleItems = orderItems.slice(0, 2);
                                    const remainingCount = Math.max(0, orderItems.length - 2);
                                    const totalQty = orderItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
                                    const firstProductId = orderItems.find((i) => i.productId)?.productId;
                                    const canReview = normalizedStatus === 'delivered' && Boolean(firstProductId);
                                    const canReturn = normalizedStatus === 'delivered';
                                    const canCancel = normalizedStatus === 'pending' || normalizedStatus === 'paid';
                                    const statusMeta = getOrderStatusMeta(order.orderStatus);

                                    return (
                                        <div
                                            key={order.orderId}
                                            className="rounded-xl border border-borderColor bg-secondary/50 hover:border-[#c2a45a]/45 transition-colors overflow-hidden shadow-xs"
                                        >
                                            {/* Card Header */}
                                            <div className="px-4 sm:px-6 py-3.5 border-b border-borderColor bg-primary/35 flex flex-wrap items-center justify-between gap-2.5">
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                    <Link
                                                        to={PATHS.ORDER_DETAIL(order.orderId)}
                                                        className="text-sm font-bold text-textPrimary hover:text-[#c2a45a] tracking-wide transition-colors"
                                                    >
                                                        #{order.orderCode}
                                                    </Link>
                                                    <span className="text-xs text-textSecondary">
                                                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                                    </span>
                                                    {order.paymentMethod && (
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-tertiary text-textSecondary border border-borderColor">
                                                            {order.paymentMethod}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2.5">
                                                    {renderTimer(order)}
                                                    <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase border ${statusMeta.badgeClass}`}>
                                                        {statusMeta.label}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Card Body: Product List */}
                                            <div className="divide-y divide-borderColor/60 px-4 sm:px-6">
                                                {visibleItems.length > 0 ? (
                                                    visibleItems.map((item, idx) => {
                                                        const variantText = [item.color, item.size].filter(Boolean).join(' • ');
                                                        const linePrice = item.subtotal ?? item.unitPrice ?? 0;
                                                        return (
                                                            <Link
                                                                key={item.orderItemId || idx}
                                                                to={PATHS.ORDER_DETAIL(order.orderId)}
                                                                className="py-3.5 flex items-center gap-3.5 sm:gap-4 group"
                                                            >
                                                                <OrderItemThumbnail
                                                                    src={item.imageUrl}
                                                                    alt={item.productName || 'Sản phẩm'}
                                                                    size="md"
                                                                />
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2 flex-wrap">
                                                                        {item.comboId && (
                                                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-[#c2a45a]/15 text-[#c2a45a] border border-[#c2a45a]/30 shrink-0">
                                                                                Combo
                                                                            </span>
                                                                        )}
                                                                        <p className="text-sm font-medium text-textPrimary group-hover:text-[#c2a45a] transition-colors line-clamp-2">
                                                                            {item.productName || 'Sản phẩm Velaro'}
                                                                        </p>
                                                                    </div>
                                                                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-textSecondary">
                                                                        {variantText && <span>Phân loại: {variantText}</span>}
                                                                        <span>x{item.quantity || 1}</span>
                                                                    </div>
                                                                </div>
                                                                <div className="text-right shrink-0">
                                                                    <p className="text-xs sm:text-sm font-semibold text-textPrimary whitespace-nowrap">
                                                                        {Number(linePrice).toLocaleString('vi-VN')}&nbsp;₫
                                                                    </p>
                                                                </div>
                                                            </Link>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="py-4 text-xs text-textMuted">
                                                        Không có thông tin sản phẩm chi tiết.
                                                    </div>
                                                )}

                                                {remainingCount > 0 && (
                                                    <Link
                                                        to={PATHS.ORDER_DETAIL(order.orderId)}
                                                        className="block py-2.5 text-center text-xs font-medium text-textSecondary hover:text-[#c2a45a] transition-colors"
                                                    >
                                                        + {remainingCount} sản phẩm khác trong đơn hàng
                                                    </Link>
                                                )}
                                            </div>

                                            {/* Card Footer */}
                                            <div className="px-4 sm:px-6 py-3.5 border-t border-borderColor bg-primary/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex items-center gap-2 text-xs sm:text-sm text-textSecondary">
                                                    <span>{totalQty > 0 ? `${totalQty} sản phẩm` : 'Đơn hàng'} · Thành tiền:</span>
                                                    <span className="text-base sm:text-lg font-bold text-[#c2a45a] whitespace-nowrap">
                                                        {(order.totalAmount || 0).toLocaleString('vi-VN')}&nbsp;₫
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                                    {canReview && (
                                                        <Link
                                                            to={`${PATHS.PRODUCT_DETAIL(firstProductId)}?focus=review-form`}
                                                            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#c2a45a] text-white dark:text-black hover:bg-accentHover transition-colors"
                                                        >
                                                            Đánh giá
                                                        </Link>
                                                    )}
                                                    <Link
                                                        to={PATHS.ORDER_DETAIL(order.orderId)}
                                                        className="px-3.5 py-2 rounded-lg text-xs font-medium border border-borderColor bg-primary text-textPrimary hover:border-[#c2a45a] hover:text-[#c2a45a] transition-colors"
                                                    >
                                                        Xem chi tiết
                                                    </Link>
                                                    {canReturn && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setReturnModalOrder(order)}
                                                            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-orange-400/40 text-orange-500 hover:bg-orange-500/10 transition-colors cursor-pointer"
                                                        >
                                                            Yêu cầu trả hàng
                                                        </button>
                                                    )}
                                                    {canCancel && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openCancelModal(order.orderId, order.orderCode)}
                                                            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-red-400/40 text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                        >
                                                            Hủy đơn hàng
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            </>
                        )}
                    </>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-1.5 mt-10">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => prev - 1)}
                            className="w-9 h-9 flex items-center justify-center rounded border border-borderColor text-textSecondary hover:bg-borderColor hover:text-textPrimary disabled:opacity-20 disabled:hover:bg-transparent transition-all"
                        >
                            &lt;
                        </button>

                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`w-9 h-9 rounded border text-[13px] font-medium transition-all ${currentPage === i + 1
                                    ? "bg-textPrimary text-primary border-textPrimary font-bold"
                                    : "border-borderColor bg-transparent text-textSecondary hover:border-textSecondary hover:text-textPrimary"
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => prev + 1)}
                            className="w-9 h-9 flex items-center justify-center rounded border border-borderColor text-textSecondary hover:bg-borderColor hover:text-textPrimary disabled:opacity-20 disabled:hover:bg-transparent transition-all"
                        >
                            &gt;
                        </button>
                    </div>
                )}
            </div>

            {returnModalOrder && (
                <ReturnRequestModal
                    order={returnModalOrder}
                    onClose={() => setReturnModalOrder(null)}
                    onSuccess={() => {
                        setReturnModalOrder(null);
                        fetchOrders();
                    }}
                />
            )}

            <ConfirmModal 
                isOpen={cancelModalData.isOpen}
                title="Xác nhận hủy đơn hàng"
                message={`Bạn có chắc chắn muốn hủy đơn hàng ${cancelModalData.orderCode} không? Hành động này không thể hoàn tác.`}
                confirmText="Hủy đơn hàng"
                cancelText="Đóng"
                onConfirm={handleCancelOrder}
                onCancel={() => setCancelModalData({ isOpen: false, orderId: null, orderCode: '' })}
            />
        </div>
    );
};

export default OrderPage;
