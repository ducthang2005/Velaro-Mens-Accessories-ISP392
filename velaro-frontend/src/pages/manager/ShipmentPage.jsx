// src/pages/manager/ShipmentPage.jsx
import { useState, useEffect } from 'react';
import { TrackingModal } from '../../components/shipment';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { TablePageSkeleton } from '../../components/common/VelaroLoader';
import ManagerPagination from '../../components/manager/ManagerPagination';

const token = () => localStorage.getItem('token');

const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token()}` }
});

export default function ShipmentPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [searchTerm, setSearchTerm] = useState('');

    // Tracking modal
    const [trackingOpen, setTrackingOpen] = useState(false);
    const [trackingOrderNum, setTrackingOrderNum] = useState('');

    // Assign tracking form
    const [assignForm, setAssignForm] = useState({ orderId: '', trackingCode: '', shippingService: 'GHN' });
    const [assignLoading, setAssignLoading] = useState(false);
    const [assignMsg, setAssignMsg] = useState('');

    // Quick track input
    const [quickTrack, setQuickTrack] = useState('');

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/orders/manager/all');
            setOrders(data);
        } catch {
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const handleTrack = (orderNumber) => {
        setTrackingOrderNum(orderNumber);
        setTrackingOpen(true);
    };

    const handleAssignTracking = async () => {
        if (!assignForm.orderId || !assignForm.trackingCode) {
            setAssignMsg('Vui lòng nhập đủ Order ID và mã vận đơn');
            return;
        }
        setAssignLoading(true);
        setAssignMsg('');
        try {
            await api.put(
                `/orders/${assignForm.orderId}/tracking`,
                { trackingCode: assignForm.trackingCode, shippingService: assignForm.shippingService }
            );
            setAssignMsg('✓ Gán tracking thành công');
            setAssignForm({ orderId: '', trackingCode: '', shippingService: 'GHN' });
            fetchOrders();
            toast.success('Gán tracking thành công');
        } catch {
            setAssignMsg('✗ Gán tracking thất bại');
            toast.error('Gán tracking thất bại');
        } finally {
            setAssignLoading(false);
        }
    };

    const handlePushToGHN = async (orderId) => {
        try {
            toast.info(`Đang đẩy đơn hàng #${orderId} lên GHN...`);
            // 1. Get order details to build payload
            const { data: orderDetails } = await api.get(`/orders/${orderId}`);

            // 2. Build GHN Payload
            const payload = {
                payment_type_id: 1, // 1: Shop trả phí, 2: Khách trả
                note: "Đơn hàng từ Velaro",
                required_note: "CHOTHUHANG",
                to_name: orderDetails.customerName || "Khách hàng",
                to_phone: orderDetails.customerPhone || "0909999999",
                to_address: orderDetails.customerAddress || "Quận 1, TP HCM",
                to_ward_code: orderDetails.shippingWardCode || "20107", // Default: Bến Nghé (nếu null)
                to_district_id: orderDetails.shippingDistrictId || 1442,  // Default: Quận 1 (nếu null)
                cod_amount: orderDetails.orderStatus === 'paid' ? 0 : parseInt(orderDetails.totalAmount || 0),
                content: `Giao đơn hàng ${orderDetails.orderCode}`,
                weight: 500,
                length: 20,
                width: 20,
                height: 10,
                insurance_value: parseInt(orderDetails.totalAmount || 0),
                service_type_id: 2,
                items: orderDetails.items.map(item => ({
                    name: item.productName || "Sản phẩm Velaro",
                    quantity: item.quantity || 1,
                    price: parseInt(item.unitPrice || 0)
                }))
            };

            // 3. Call GHN API
            const { data: ghnResponse } = await api.post('/shipment/create-order', payload);

            if (ghnResponse && ghnResponse.data && ghnResponse.data.order_code) {
                const orderCodeGHN = ghnResponse.data.order_code;

                // 4. Save tracking code to DB
                await api.put(
                    `/orders/${orderId}/tracking`,
                    { trackingCode: orderCodeGHN, shippingService: 'GHN' }
                );

                toast.success(`Tạo đơn GHN thành công! Mã VĐ: ${orderCodeGHN}`);
                fetchOrders();
            } else {
                toast.error('Lỗi từ GHN: Không nhận được mã vận đơn');
            }
        } catch (error) {
            console.error("Lỗi đẩy GHN", error);
            const errorMsg = error.response?.data?.message || 'Không thể tạo đơn trên GHN';
            toast.error(errorMsg);
        }
    };

    const statusLabel = (status) => {
        const map = {
            pending: {
                text: "Chờ xác nhận",
                cls: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-600/30 dark:border-amber-500/30"
            },
            paid: {
                text: "Đã thanh toán",
                cls: "bg-green-500/15 text-green-800 dark:text-green-300 border border-green-600/30 dark:border-green-500/30"
            },
            confirmed: {
                text: "Đã xác nhận",
                cls: "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-600/30 dark:border-cyan-500/30"
            },
            processing: {
                text: "Đang xử lý",
                cls: "bg-orange-500/15 text-orange-800 dark:text-orange-300 border border-orange-600/30 dark:border-orange-500/30"
            },
            shipping: {
                text: "Đang giao",
                cls: "bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-600/30 dark:border-blue-500/30"
            },
            delivered: {
                text: "Đã giao",
                cls: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30"
            },
            returned: {
                text: "Đã hoàn hàng",
                cls: "bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-600/30 dark:border-purple-500/30"
            },
            failed: {
                text: "Thất bại",
                cls: "bg-red-500/15 text-red-700 dark:text-red-400 border border-red-600/30 dark:border-red-500/30"
            },
            cancelled: {
                text: "Đã hủy",
                cls: "bg-red-500/15 text-red-700 dark:text-red-400 border border-red-600/30 dark:border-red-500/30"
            }
        };

        return map[status] || {
            text: status,
            cls: "bg-tertiary/70 text-textSecondary border border-borderColor"
        };
    };

    const filteredOrders = orders.filter((o) => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return true;
        return (
            (o.orderCode || "").toLowerCase().includes(term) ||
            (o.trackingCode || "").toLowerCase().includes(term)
        );
    });

    if (loading && orders.length === 0) {
        return <TablePageSkeleton title="Quản lý Vận chuyển" />;
    }

    const currentOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const actionButtonClass = "inline-flex items-center justify-center px-3 py-1 text-xs font-medium rounded-md border transition-colors";
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <div className="p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý vận chuyển</h1>
                    <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
                        Tổng số: <span className="text-textPrimary font-semibold">{filteredOrders.length}</span> đơn hàng
                    </span>
                </div>
                <button
                    type="button"
                    onClick={fetchOrders}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-borderColor bg-primary px-4 py-2 text-xs sm:text-sm font-semibold text-textPrimary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#141414]"
                >
                    ↻ Làm mới
                </button>
            </div>

            {/* Ô tìm kiếm */}
            <div className="mb-4">
                <div className="relative w-full sm:max-w-sm">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"
                        />
                    </svg>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Tìm theo mã đơn hoặc mã GHN..."
                        className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Mobile Card View (< md) */}
            <div className="md:hidden space-y-3">
                {currentOrders.length === 0 ? (
                    <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
                        {searchTerm ? "Không tìm thấy đơn hàng phù hợp" : "Chưa có đơn hàng nào"}
                    </div>
                ) : (
                    currentOrders.map((order) => {
                        const s = statusLabel(order.orderStatus);
                        return (
                            <div
                                key={order.orderId}
                                className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-xs text-textMuted tabular-nums">#{order.orderId}</span>
                                        <span className="font-mono text-sm font-bold text-textPrimary truncate">
                                            {order.orderCode}
                                        </span>
                                    </div>
                                    <span className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${s.cls}`}>
                                        {s.text}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 border-t border-borderColor/60 pt-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="text-[11px] text-textMuted">Mã GHN</p>
                                        <p className="font-mono font-bold text-blue-700 dark:text-blue-400 truncate">
                                            {order.trackingCode || <span className="text-textMuted font-normal">—</span>}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[11px] text-textMuted">Tổng tiền</p>
                                        <p className="font-bold text-textPrimary tabular-nums">
                                            {order.totalAmount?.toLocaleString('vi-VN')}đ
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Desktop & Tablet Table (>= md) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                <table className="w-full min-w-[680px] text-sm text-textSecondary">
                    <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                        <tr>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">ID</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Mã đơn</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Mã GHN</th>
                            <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Trạng thái</th>
                            <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">Tổng tiền</th>
                        </tr>
                    </thead>
                    <tbody className={loading ? 'opacity-60 transition-opacity duration-200' : 'transition-opacity duration-200'}>
                        {currentOrders.length === 0 ? (
                            <tr><td colSpan={5} className="text-center py-10 text-textSecondary">{searchTerm ? "Không tìm thấy đơn hàng phù hợp" : "Chưa có đơn hàng nào"}</td></tr>
                        ) : (
                            currentOrders.map((order) => {
                                const s = statusLabel(order.orderStatus);
                                return (
                                    <tr key={order.orderId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                                        <td className={`px-4 py-2 align-middle text-textSecondary whitespace-nowrap tabular-nums ${rowHeightClass}`}>#{order.orderId}</td>
                                        <td className={`px-4 py-2 align-middle font-mono font-semibold text-textPrimary whitespace-nowrap ${rowHeightClass}`}>{order.orderCode}</td>
                                        <td className={`px-4 py-2 align-middle font-mono text-xs text-blue-700 dark:text-blue-400 font-bold whitespace-nowrap ${rowHeightClass}`}>
                                            {order.trackingCode || <span className="text-textMuted font-normal">—</span>}
                                        </td>
                                        <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                                            <span
                                                className={`inline-block px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap ${s.cls}`}
                                            >
                                                {s.text}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-right font-semibold text-textPrimary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {order.totalAmount?.toLocaleString('vi-VN')}đ
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
            <ManagerPagination
                currentPage={currentPage}
                totalItems={filteredOrders.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                itemLabel="đơn hàng"
            />


            <TrackingModal
                isOpen={trackingOpen}
                onClose={() => setTrackingOpen(false)}
                defaultOrderNumber={trackingOrderNum}
            />
        </div>
    );
}