// src/pages/manager/ShipmentPage.jsx
import { useState, useEffect } from 'react';
import { TrackingModal } from '../../components/shipment';
import api from '../../services/api';
import { toast } from 'react-toastify';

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
                cls: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
            },
            paid: {
                text: "Đã thanh toán",
                cls: "bg-green-500/10 text-green-400 border border-green-500/20"
            },
            confirmed: {
                text: "Đã xác nhận",
                cls: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
            },
            processing: {
                text: "Đang xử lý",
                cls: "bg-orange-500/10 text-orange-400 border border-orange-500/20"
            },
            shipping: {
                text: "Đang giao",
                cls: "bg-blue-500/10 text-blue-400 border border-blue-500/20"
            },
            delivered: {
                text: "Đã giao",
                cls: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            },
            returned: {
                text: "Đã hoàn hàng",
                cls: "bg-purple-500/10 text-purple-400 border border-purple-500/20"
            },
            failed: {
                text: "Thất bại",
                cls: "bg-red-500/10 text-red-400 border border-red-500/20"
            },
            cancelled: {
                text: "Đã hủy",
                cls: "bg-red-500/10 text-red-400 border border-red-500/20"
            }
        };

        return map[status] || {
            text: status,
            cls: "bg-gray-500/10 text-textSecondary border border-gray-500/20"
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

    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const currentOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const actionButtonClass = "inline-flex items-center justify-center px-3 py-1 text-xs font-medium rounded-md border transition-colors";
    const rowHeightClass = "h-[44px] min-h-[44px]";

    return (
        <div className="p-6">   
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">Quản lý vận chuyển</h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{filteredOrders.length}</span> đơn hàng
                </div>
                <button
                    onClick={fetchOrders}
                    className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
                >
                    ↻ Làm mới
                </button>
            </div>

            {/* Ô tìm kiếm */}
            <div className="mb-4">
                <div className="relative max-w-sm">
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
                        className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                <table className="w-full table-fixed text-sm text-textSecondary">
                    <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                        <tr>
                            <th className="px-4 py-3 text-left font-medium">ID</th>
                            <th className="px-4 py-3 text-left font-medium">Mã đơn</th>
                            <th className="px-4 py-3 text-left font-medium">Mã GHN</th>
                            <th className="px-4 py-3 text-left font-medium">Trạng thái</th>
                            <th className="px-4 py-3 text-left font-medium">Tổng tiền</th>
                            <th className="px-4 py-3 text-center font-medium">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6} className="text-center py-10 text-textSecondary">Đang tải...</td></tr>
                        ) : currentOrders.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-10 text-textSecondary">{searchTerm ? "Không tìm thấy đơn hàng phù hợp" : "Chưa có đơn hàng nào"}</td></tr>
                        ) : (
                            currentOrders.map((order) => {
                                const s = statusLabel(order.orderStatus);
                                return (
                                    <tr key={order.orderId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                                        <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>#{order.orderId}</td>
                                        <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{order.orderCode}</td>
                                        <td className={`px-3 py-1 align-middle font-mono text-xs text-blue-400 font-bold leading-none ${rowHeightClass}`}>
                                            {order.trackingCode || <span className="text-textMuted font-normal">—</span>}
                                        </td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            <span
                                                className={`px-3 py-1 rounded-md border text-xs font-medium ${s.cls}`}
                                            >
                                                {s.text}
                                            </span>
                                        </td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            {order.totalAmount?.toLocaleString('vi-VN')}đ
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                                            <div className="flex min-h-[24px] items-center justify-center gap-2">
                                                {order.orderStatus === 'delivered' ? (
                                                    <span className="text-xs text-green-500 font-medium">
                                                        Giao hàng thành công
                                                    </span>
                                                ) : (order.orderStatus === 'cancelled' || order.orderStatus === 'failed') ? (
                                                    <span className="text-xs text-textSecondary font-medium">
                                                        Không giao
                                                    </span>
                                                ) : order.trackingCode ? (
                                                    <div className="flex min-h-[24px] flex-col items-center justify-center gap-1 w-32">
                                                        {order.orderStatus === 'shipping' && (
                                                            <div className="flex flex-col gap-1 p-1.5 border border-purple-200 rounded bg-purple-50">
                                                                <span className="text-[9px] font-bold text-purple-700 uppercase text-center">Mock Webhook GHN</span>
                                                                <button
                                                                    onClick={async () => {
                                                                        try {
                                                                            const m = await import('../../services/shipmentService');
                                                                            await m.shipmentService.mockWebhook(order.trackingCode, 'delivered');
                                                                            toast.success('Đã gọi Webhook: Giao thành công');
                                                                            fetchOrders();
                                                                        } catch (e) {
                                                                            toast.error('Lỗi khi giả lập webhook');
                                                                        }
                                                                    }}
                                                                    className={`${actionButtonClass} bg-green-500 text-textPrimary border-green-500 hover:bg-green-600 shadow-sm`}
                                                                >
                                                                    Giao thành công
                                                                </button>
                                                                <button
                                                                    onClick={async () => {
                                                                        if (window.confirm('Giả lập GHN báo hủy/rớt đơn?')) {
                                                                            try {
                                                                                const m = await import('../../services/shipmentService');
                                                                                await m.shipmentService.mockWebhook(order.trackingCode, 'cancel');
                                                                                toast.success('Đã gọi Webhook: Hủy đơn');
                                                                                fetchOrders();
                                                                            } catch (e) {
                                                                                toast.error('Lỗi khi giả lập webhook');
                                                                            }
                                                                        }
                                                                    }}
                                                                    className={`${actionButtonClass} bg-red-500 text-textPrimary border-red-500 hover:bg-red-600 shadow-sm`}
                                                                >
                                                                    Hủy / Rớt đơn
                                                                </button>
                                                                <button
                                                                    onClick={async () => {
                                                                        try {
                                                                            const m = await import('../../services/shipmentService');
                                                                            await m.shipmentService.mockWebhook(order.trackingCode, 'return');
                                                                            toast.success('Đã gọi Webhook: Hoàn hàng');
                                                                            fetchOrders();
                                                                        } catch (e) {
                                                                            toast.error('Lỗi khi giả lập webhook');
                                                                        }
                                                                    }}
                                                                    className={`${actionButtonClass} bg-orange-500 text-textPrimary border-orange-500 hover:bg-orange-600 shadow-sm`}
                                                                >
                                                                    Hoàn hàng
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : order.orderStatus === 'pending' || order.orderStatus === 'paid' ? (
                                                    <button
                                                        onClick={async () => {
                                                            try {
                                                                await api.put(`/orders/${order.orderId}/status`, { status: 'processing' });
                                                                toast.success('Đã duyệt đơn! Trạng thái: Đang chuẩn bị hàng');
                                                                fetchOrders();
                                                            } catch (e) {
                                                                toast.error('Lỗi khi duyệt đơn');
                                                            }
                                                        }}
                                                        className={`${actionButtonClass} bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20`}
                                                    >
                                                        Duyệt đơn
                                                    </button>
                                                ) : order.orderStatus === 'processing' ? (
                                                    <button
                                                        onClick={() => handlePushToGHN(order.orderId)}
                                                        className={`${actionButtonClass} bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20`}
                                                    >
                                                        Giao cho GHN
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-textSecondary">Không có thao tác</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
            <div className="flex justify-end p-4">
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang trước
                    </button>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang sau
                    </button>
                </div>
            </div>


            <TrackingModal
                isOpen={trackingOpen}
                onClose={() => setTrackingOpen(false)}
                defaultOrderNumber={trackingOrderNum}
            />
        </div>
    );
}