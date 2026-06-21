// src/pages/manager/ShipmentPage.jsx
import { useState } from 'react';
import { TrackingModal } from '../../components/shipment';
import { shipmentService } from '../../services/shipmentService';

export default function ShipmentPage() {
    const [trackingOpen, setTrackingOpen] = useState(false);
    const [trackingOrderNum, setTrackingOrderNum] = useState('');
    const [cancelLoading, setCancelLoading] = useState(null);

    // Giả lập danh sách đơn đã tạo vận đơn — thực tế fetch từ order API
    const [orders] = useState([
        // { id: 1, orderNumber: 'VTP123456', customerName: 'Nguyễn Văn A', status: 'Đang giao' }
    ]);

    const handleTrack = (orderNumber) => {
        setTrackingOrderNum(orderNumber);
        setTrackingOpen(true);
    };

    const handleCancel = async (orderNumber) => {
        if (!window.confirm(`Hủy vận đơn ${orderNumber}?`)) return;
        setCancelLoading(orderNumber);
        try {
            await shipmentService.cancelOrder(orderNumber, 'Hủy bởi manager');
            alert('Đã hủy vận đơn thành công');
        } catch {
            alert('Không thể hủy vận đơn');
        } finally {
            setCancelLoading(null);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Quản lý vận chuyển</h1>
            </div>

            {/* Quick tracking */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">Tra cứu nhanh</h2>
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Nhập mã vận đơn Viettel Post..."
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                        value={trackingOrderNum}
                        onChange={(e) => setTrackingOrderNum(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && setTrackingOpen(true)}
                    />
                    <button
                        onClick={() => setTrackingOpen(true)}
                        disabled={!trackingOrderNum.trim()}
                        className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-40"
                    >
                        Tra cứu
                    </button>
                </div>
            </div>

            {/* Order table */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã đơn</th>
                            <th className="text-left px-4 py-3 font-semibold text-gray-600">Mã vận đơn VTP</th>
                            <th className="text-left px-4 py-3 font-semibold text-gray-600">Khách hàng</th>
                            <th className="text-left px-4 py-3 font-semibold text-gray-600">Trạng thái</th>
                            <th className="text-left px-4 py-3 font-semibold text-gray-600">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-12 text-gray-400">
                                    Chưa có vận đơn nào
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => (
                                <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">#{order.id}</td>
                                    <td className="px-4 py-3 font-mono text-xs">{order.orderNumber}</td>
                                    <td className="px-4 py-3">{order.customerName}</td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 flex gap-2">
                                        <button
                                            onClick={() => handleTrack(order.orderNumber)}
                                            className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100"
                                        >
                                            Tracking
                                        </button>
                                        <button
                                            onClick={() => handleCancel(order.orderNumber)}
                                            disabled={cancelLoading === order.orderNumber}
                                            className="text-xs px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                        >
                                            {cancelLoading === order.orderNumber ? '...' : 'Hủy'}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <TrackingModal
                isOpen={trackingOpen}
                onClose={() => setTrackingOpen(false)}
                defaultOrderNumber={trackingOrderNum}
            />
        </div>
    );
}