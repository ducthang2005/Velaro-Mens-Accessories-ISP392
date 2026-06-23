// src/pages/manager/ShipmentPage.jsx
import { useState, useEffect } from 'react';
import { TrackingModal } from '../../components/shipment';
import axios from 'axios';
import { toast } from 'react-toastify';

const token = () => localStorage.getItem('token');

const authHeaders = () => ({
    headers: { Authorization: `Bearer ${token()}` }
});

export default function ShipmentPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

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

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/api/orders/manager/all', authHeaders());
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
            await axios.put(
                `/api/orders/${assignForm.orderId}/tracking`,
                { trackingCode: assignForm.trackingCode, shippingService: assignForm.shippingService },
                authHeaders()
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
            const { data: orderDetails } = await axios.get(`/api/orders/${orderId}`, authHeaders());
            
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
            const { data: ghnResponse } = await axios.post('/api/shipment/create-order', payload, authHeaders());
            
            if (ghnResponse && ghnResponse.data && ghnResponse.data.order_code) {
                const orderCodeGHN = ghnResponse.data.order_code;
                
                // 4. Save tracking code to DB
                await axios.put(
                    `/api/orders/${orderId}/tracking`,
                    { trackingCode: orderCodeGHN, shippingService: 'GHN' },
                    authHeaders()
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
            paid: { text: 'Đã thanh toán', cls: 'bg-green-100 text-green-700' },
            pending: { text: 'Chờ xử lý', cls: 'bg-yellow-100 text-yellow-700' },
            shipping: { text: 'Đang giao', cls: 'bg-blue-100 text-blue-700' },
            delivered: { text: 'Đã giao', cls: 'bg-green-100 text-green-700' },
            failed: { text: 'Thất bại', cls: 'bg-red-100 text-red-700' },
            cancelled: { text: 'Đã hủy', cls: 'bg-gray-100 text-gray-500' },
        };
        return map[status] || { text: status, cls: 'bg-gray-100 text-gray-500' };
    };

    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const currentOrders = orders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-white">Quản lý vận chuyển</h1>



            {/* Danh sách đơn hàng */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden text-black">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-700">Tất cả đơn hàng</h2>
                    <button onClick={fetchOrders} className="text-xs text-gray-500 hover:text-black">↻ Làm mới</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">ID</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã đơn</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã GHN</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Trạng thái</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Tổng tiền</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Đang tải...</td></tr>
                            ) : currentOrders.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Chưa có đơn hàng nào</td></tr>
                            ) : (
                                currentOrders.map((order) => {
                                    const s = statusLabel(order.orderStatus);
                                    return (
                                        <tr key={order.orderId} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="px-4 py-3 text-gray-500">#{order.orderId}</td>
                                            <td className="px-4 py-3 font-medium">{order.orderCode}</td>
                                            <td className="px-4 py-3 font-mono text-xs text-blue-600 font-bold">
                                                {order.trackingCode || <span className="text-gray-300 font-normal">—</span>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.cls}`}>
                                                    {s.text}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.totalAmount?.toLocaleString('vi-VN')}đ
                                            </td>
                                            <td className="px-4 py-3 flex gap-2">
                                                {order.orderStatus === 'delivered' ? (
                                                    <span className="text-xs text-green-500 font-medium mt-1">Giao hàng thành công</span>
                                                ) : (order.orderStatus === 'cancelled' || order.orderStatus === 'failed') ? (
                                                    <span className="text-xs text-gray-400 italic mt-1">Không giao</span>
                                                ) : order.trackingCode ? (
                                                    <div className="flex flex-col gap-1 w-32">
                                                        {order.orderStatus === 'shipping' && (
                                                            <div className="flex flex-col gap-1 mt-1 p-1.5 border border-purple-200 rounded bg-purple-50">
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
                                                                    className="text-[10px] px-1.5 py-1 rounded bg-green-500 text-white hover:bg-green-600 shadow-sm"
                                                                >
                                                                    Giao thành công
                                                                </button>
                                                                <button
                                                                    onClick={async () => {
                                                                        if(window.confirm('Giả lập GHN báo hủy/rớt đơn?')) {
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
                                                                    className="text-[10px] px-1.5 py-1 rounded bg-red-500 text-white hover:bg-red-600 shadow-sm"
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
                                                                    className="text-[10px] px-1.5 py-1 rounded bg-orange-500 text-white hover:bg-orange-600 shadow-sm"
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
                                                                await axios.put(`/api/orders/${order.orderId}/status`, { status: 'processing' }, authHeaders());
                                                                toast.success('Đã duyệt đơn! Trạng thái: Đang chuẩn bị hàng');
                                                                fetchOrders();
                                                            } catch (e) {
                                                                toast.error('Lỗi khi duyệt đơn');
                                                            }
                                                        }}
                                                        className="text-xs px-3 py-1.5 rounded-lg bg-blue-500 text-white hover:bg-blue-600 shadow-sm"
                                                    >
                                                        Duyệt đơn
                                                    </button>
                                                ) : order.orderStatus === 'processing' ? (
                                                    <button
                                                        onClick={() => handlePushToGHN(order.orderId)}
                                                        className="text-xs px-3 py-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 shadow-sm"
                                                    >
                                                        Giao cho GHN
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-gray-400">Không có thao tác</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                    {totalPages > 1 && (
                        <div className="flex justify-end p-4 border-t border-gray-100 bg-white">
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Trang trước
                                </button>
                                <button 
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Trang sau
                                </button>
                            </div>
                        </div>
                    )}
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