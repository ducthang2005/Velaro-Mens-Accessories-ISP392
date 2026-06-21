// src/components/shipment/TrackingModal.jsx
import { useState } from 'react';
import { shipmentService } from '../../services/shipmentService';

const STATUS_COLOR = {
    default: 'bg-gray-300',
    active: 'bg-black',
};

export default function TrackingModal({ isOpen, onClose, defaultOrderNumber = '' }) {
    const [orderNumber, setOrderNumber] = useState(defaultOrderNumber);
    const [statusList, setStatusList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searched, setSearched] = useState(false);

    const handleTrack = async () => {
        if (!orderNumber.trim()) return;
        setLoading(true);
        setError('');
        setStatusList([]);
        setSearched(false);
        try {
            const data = await shipmentService.trackOrder(orderNumber.trim());
            setStatusList(data?.data || []);
            setSearched(true);
        } catch {
            setError('Không tìm thấy đơn hàng hoặc lỗi kết nối.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold">Tra cứu vận đơn</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
                </div>

                {/* Search */}
                <div className="flex gap-2 mb-4">
                    <input
                        type="text"
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                        placeholder="Nhập mã vận đơn..."
                        value={orderNumber}
                        onChange={(e) => setOrderNumber(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                    />
                    <button
                        onClick={handleTrack}
                        disabled={loading || !orderNumber.trim()}
                        className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50 whitespace-nowrap"
                    >
                        {loading ? '...' : 'Tra cứu'}
                    </button>
                </div>

                {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

                {/* Timeline */}
                {statusList.length > 0 && (
                    <div className="max-h-80 overflow-y-auto space-y-0 pr-1">
                        {statusList.map((item, idx) => (
                            <div key={idx} className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${idx === 0 ? STATUS_COLOR.active : STATUS_COLOR.default}`} />
                                    {idx < statusList.length - 1 && <div className="w-px flex-1 bg-gray-200 my-1" />}
                                </div>
                                <div className="pb-4">
                                    <p className={`text-sm font-medium ${idx === 0 ? 'text-black' : 'text-gray-500'}`}>
                                        {item.ORDER_STATUS_NAME}
                                    </p>
                                    {item.LOCALION_CURRENTLY && (
                                        <p className="text-xs text-gray-400 mt-0.5">{item.LOCALION_CURRENTLY}</p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-0.5">{item.TIME}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {searched && statusList.length === 0 && !error && (
                    <p className="text-sm text-gray-500 text-center py-6">Không có dữ liệu cho mã vận đơn này.</p>
                )}
            </div>
        </div>
    );
}