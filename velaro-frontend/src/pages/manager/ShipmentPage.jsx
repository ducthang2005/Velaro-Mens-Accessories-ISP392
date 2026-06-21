// src/pages/manager/ShipmentPage.jsx
import { useState, useEffect } from 'react';
import { TrackingModal } from '../../components/shipment';
import { shipmentService } from '../../services/shipmentService';
import axios from 'axios';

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
    const [assignForm, setAssignForm] = useState({ orderId: '', trackingCode: '', shippingService: 'LCOD' });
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
            setAssignForm({ orderId: '', trackingCode: '', shippingService: 'LCOD' });
            fetchOrders();
        } catch {
            setAssignMsg('✗ Gán tracking thất bại');
        } finally {
            setAssignLoading(false);
        }
    };

    const statusLabel = (status) => {
        const map = {
            paid: { text: 'Đã thanh toán', cls: 'bg-green-100 text-green-700' },
            pending: { text: 'Chờ xử lý', cls: 'bg-yellow-100 text-yellow-700' },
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Gán tracking */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 text-black">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4">Gán mã vận đơn VTP vào đơn hàng</h2>
                    <div className="space-y-3">
                        <input
                            type="number"
                            placeholder="Order ID (số)"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-black"
                            value={assignForm.orderId}
                            onChange={(e) => setAssignForm(f => ({ ...f, orderId: e.target.value }))}
                        />
                        <input
                            type="text"
                            placeholder="Mã vận đơn Viettel Post..."
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-black"
                            value={assignForm.trackingCode}
                            onChange={(e) => setAssignForm(f => ({ ...f, trackingCode: e.target.value }))}
                        />
                        <select
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-black"
                            value={assignForm.shippingService}
                            onChange={(e) => setAssignForm(f => ({ ...f, shippingService: e.target.value }))}
                        >
                            <option value="LCOD">LCOD - Giao hàng thu tiền</option>
                            <option value="SCOD">SCOD - Giao hàng nhanh thu tiền</option>
                            <option value="VCN">VCN - Chuyển phát nhanh</option>
                            <option value="PTN">PTN - Phát tận nhà</option>
                        </select>
                        <button
                            onClick={handleAssignTracking}
                            disabled={assignLoading}
                            className="w-full bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                        >
                            {assignLoading ? 'Đang lưu...' : 'Gán tracking'}
                        </button>
                        {assignMsg && (
                            <p className={`text-sm ${assignMsg.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>
                                {assignMsg}
                            </p>
                        )}
                    </div>
                </div>

                {/* Tra cứu nhanh */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5 text-black">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4">Tra cứu vận đơn</h2>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Nhập mã vận đơn VTP..."
                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-black"
                            value={quickTrack}
                            onChange={(e) => setQuickTrack(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleTrack(quickTrack)}
                        />
                        <button
                            onClick={() => handleTrack(quickTrack)}
                            disabled={!quickTrack.trim()}
                            className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-40"
                        >
                            Tra cứu
                        </button>
                    </div>
                </div>
            </div>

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
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã VTP</th>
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
                                            <td className="px-4 py-3 font-mono text-xs text-gray-500">
                                                {order.trackingCode || <span className="text-gray-300">—</span>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.cls}`}>
                                                    {s.text}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.totalAmount?.toLocaleString('vi-VN')}đ
                                            </td>
                                            <td className="px-4 py-3">
                                                {order.trackingCode ? (
                                                    <button
                                                        onClick={() => handleTrack(order.trackingCode)}
                                                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100"
                                                    >
                                                        Tracking
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => setAssignForm(f => ({ ...f, orderId: String(order.orderId) }))}
                                                        className="text-xs px-3 py-1.5 rounded-lg border border-blue-300 text-blue-600 hover:bg-blue-50"
                                                    >
                                                        Gán tracking
                                                    </button>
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