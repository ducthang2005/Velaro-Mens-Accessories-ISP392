import React, { useState, useEffect } from 'react';
import orderService from "../../services/orderService";
import { Link, useLocation } from 'react-router-dom';
import { PATHS } from "../../constants/paths";
import ReturnRequestModal from '../../components/order/ReturnRequestModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { toast } from 'react-toastify';

const OrderPage = () => {
    const location = useLocation();
    const justPaidOrderCode = location.state?.justPaidOrderCode;
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date().getTime());
    const [returnModalOrder, setReturnModalOrder] = useState(null);
    const [cancelModalData, setCancelModalData] = useState({ isOpen: false, orderId: null, orderCode: '' });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = orders.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(orders.length / itemsPerPage);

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

    if (loading) return <div className="p-8 text-center text-textSecondary bg-primary min-h-screen">Đang tải lịch sử đơn hàng...</div>;

    return (
        <div className="bg-primary min-h-screen text-textPrimary font-sans antialiased selection:bg-[#c2a45a]/30">
            <div className="max-w-6xl mx-auto px-6 py-12">

                {/* Header */}
                <h1 className="text-4xl font-luxury text-textPrimary mb-6 leading-tight tracking-normal">
                    Lịch sử Đơn hàng
                </h1>
                <p className="text-textSecondary mb-10 text-[14px]">
                    Danh sách các đơn hàng bạn đã đặt trên hệ thống của Velaro.
                </p>

                {orders.length === 0 ? (
                    <div className="text-center text-textMuted py-16 border border-borderColor rounded-lg bg-secondary">
                        Bạn chưa có đơn hàng nào.
                    </div>
                ) : (
                    /* Table Container */
                    <div className="bg-secondary/40 border border-borderColor rounded-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-borderColor text-textSecondary text-[12px] uppercase tracking-wider font-semibold">
                                        <th className="py-5 px-6 font-medium w-[25%]">Mã Đơn</th>
                                        <th className="py-5 px-6 font-medium w-[20%]">Ngày Đặt</th>
                                        <th className="py-5 px-6 font-medium w-[20%]">Tổng Tiền</th>
                                        <th className="py-5 px-6 font-medium w-[20%]">Trạng Thái</th>
                                        <th className="py-5 px-6 font-medium w-[15%]">Hành Động</th>
                                    </tr>
                                </thead>
                                <tbody className="text-textPrimary text-[14px] divide-y divide-borderColor">
                                    {currentOrders.map(order => {
                                        const normalizedStatus = (order.orderStatus || '').toLowerCase();
                                        const firstProductId = order.items?.[0]?.productId || order.orderItems?.[0]?.productId;
                                        const canReview = normalizedStatus === 'delivered' && Boolean(firstProductId);
                                        const canReturn = normalizedStatus === 'delivered';
                                        const canCancel = normalizedStatus === 'pending' || normalizedStatus === 'paid';

                                        return (
                                            <tr key={order.orderId} className="hover:bg-textPrimary/5 transition-colors">
                                                {/* Mã Đơn */}
                                                <td className="py-5 px-6 font-bold text-textPrimary tracking-wide">
                                                    {order.orderCode}
                                                </td>

                                                {/* Ngày Đặt */}
                                                <td className="py-5 px-6 text-textSecondary">
                                                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                                </td>

                                                {/* Tổng Tiền */}
                                                <td className="py-5 px-6 font-bold text-[#c2a45a] text-[15px]">
                                                    {order.totalAmount.toLocaleString('vi-VN')} đ
                                                </td>

                                                {/* Trạng Thái & Link Đánh Giá */}
                                                <td className="py-5 px-6">
                                                    <div className="inline-flex flex-col items-start">
                                                        <span className={`inline-flex items-center justify-center px-4 py-1 rounded-full text-[11px] font-medium tracking-wide uppercase border ${order.orderStatus === 'delivered' || order.orderStatus === 'completed' ? 'border-green-300 text-green-700 bg-green-50 dark:border-[#1e5235] dark:text-[#4ade80] dark:bg-[#1e5235]/10' :
                                                                order.orderStatus === 'shipping' ? 'border-blue-300 text-blue-600 bg-blue-50 dark:border-blue-900 dark:text-blue-400 dark:bg-blue-950/20' :
                                                                    order.orderStatus === 'paid' ? 'border-blue-300 text-blue-600 bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:bg-blue-900/20' :
                                                                        order.orderStatus === 'confirmed' ? 'border-cyan-300 text-cyan-700 bg-cyan-50 dark:border-cyan-700 dark:text-cyan-400 dark:bg-cyan-900/20' :
                                                                            order.orderStatus === 'failed' || order.orderStatus === 'cancelled' ? 'border-red-300 text-red-600 bg-red-50 dark:border-[#7f1d1d] dark:text-[#f87171] dark:bg-[#7f1d1d]/10' :
                                                                                order.orderStatus === 'processing' ? 'border-amber-300 text-amber-700 bg-amber-50 dark:border-amber-900 dark:text-amber-400 dark:bg-amber-950/20' :
                                                                                    order.orderStatus === 'returning' ? 'border-purple-300 text-purple-600 bg-purple-50 dark:border-purple-700 dark:text-purple-400 dark:bg-purple-900/20' :
                                                                                        order.orderStatus === 'returned' ? 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:bg-emerald-900/10' :
                                                                                            'border-borderColor text-textSecondary bg-tertiary'
                                                            }`}>
                                                            {order.orderStatus === 'failed' ? 'Thất Bại' :
                                                                order.orderStatus === 'cancelled' ? 'Đã Hủy' :
                                                                    order.orderStatus === 'delivered' ? 'Đã Giao Hàng' :
                                                                        order.orderStatus === 'completed' ? 'Hoàn Thành' :
                                                                            order.orderStatus === 'shipping' ? 'Đang Giao Hàng' :
                                                                                order.orderStatus === 'paid' ? 'Đã Thanh Toán' :
                                                                                    order.orderStatus === 'confirmed' ? 'Đã Xác Nhận' :
                                                                                        order.orderStatus === 'processing' ? 'Đang Chuẩn Bị' :
                                                                                            order.orderStatus === 'returning' ? 'Đang Hoàn Trả' :
                                                                                                order.orderStatus === 'returned' ? 'Hoàn Trả Thành Công' : 'Chờ Xử Lý'}
                                                        </span>

                                                        {/*LINK ĐÁNH GIÁ*/}
                                                        {canReview && (
                                                            <Link
                                                                to={`${PATHS.PRODUCT_DETAIL(firstProductId)}?focus=review-form`}
                                                                className="text-[#c2a45a] hover:text-textPrimary text-[11px] mt-1.5 underline underline-offset-4 tracking-wide transition-colors duration-200"
                                                            >
                                                                Viết đánh giá
                                                            </Link>
                                                        )}

                                                        {renderTimer(order)}
                                                    </div>
                                                </td>

                                                {/* Hành Động */}
                                                <td className="py-5 px-6">
                                                    <div className="flex flex-col gap-1.5 items-start">
                                                        <Link to={PATHS.ORDER_DETAIL(order.orderId)} className="text-[#c2a45a] hover:text-[#d4b465] text-[13px] font-medium transition-colors">
                                                            Xem Chi Tiết
                                                        </Link>
                                                        {canCancel && (
                                                            <button
                                                                onClick={() => openCancelModal(order.orderId, order.orderCode)}
                                                                className="text-red-400 hover:text-red-300 text-[13px] font-medium transition-colors"
                                                            >
                                                                Hủy đơn hàng
                                                            </button>
                                                        )}
                                                        {canReturn && (
                                                            <button
                                                                onClick={() => setReturnModalOrder(order)}
                                                                className="text-orange-400 hover:text-orange-300 text-[13px] font-medium transition-colors"
                                                            >
                                                                Yêu cầu trả hàng
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {/* Giữ chiều cao cố định cho Table */}
                                    {Array.from({ length: itemsPerPage - currentOrders.length }).map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-[65px]">
                                            <td colSpan="5">&nbsp;</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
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