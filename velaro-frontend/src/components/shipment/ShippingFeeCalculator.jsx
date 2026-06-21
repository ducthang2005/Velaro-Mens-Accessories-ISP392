// src/components/shipment/ShippingFeeCalculator.jsx
import { useState } from 'react';
import { shipmentService } from '../../services/shipmentService';

// Đổi theo địa chỉ kho shop
const SHOP_PROVINCE_ID = 202;
const SHOP_DISTRICT_ID = 1454;

export default function ShippingFeeCalculator({ receiverAddress, totalWeight = 500, totalPrice = 0, onFeeSelected }) {
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [calculated, setCalculated] = useState(false);

    const calculate = async () => {
        if (!receiverAddress?.districtId || !receiverAddress?.provinceId) {
            setError('Vui lòng chọn địa chỉ đầy đủ trước');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const result = await shipmentService.calculateFee({
                senderProvince: SHOP_PROVINCE_ID,
                senderDistrict: SHOP_DISTRICT_ID,
                receiverProvince: receiverAddress.provinceId,
                receiverDistrict: receiverAddress.districtId,
                weight: totalWeight,
                price: totalPrice,
            });
            const list = result?.data || [];
            setServices(list);
            setCalculated(true);
            if (list.length > 0) {
                setSelectedService(list[0]);
                if (onFeeSelected) onFeeSelected(list[0]);
            }
        } catch {
            setError('Không tính được phí vận chuyển, thử lại sau.');
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (service) => {
        setSelectedService(service);
        if (onFeeSelected) onFeeSelected(service);
    };

    return (
        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Phí vận chuyển</h3>
                <button
                    onClick={calculate}
                    disabled={loading}
                    className="text-xs bg-black text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >
                    {loading ? 'Đang tính...' : calculated ? 'Tính lại' : 'Tính phí'}
                </button>
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            {services.length > 0 && (
                <div className="space-y-2">
                    {services.map((s, idx) => (
                        <label
                            key={idx}
                            className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-colors ${selectedService?.MA_DV_CHINH === s.MA_DV_CHINH
                                    ? 'border-black bg-white'
                                    : 'border-gray-200 bg-white hover:border-gray-400'
                                }`}
                        >
                            <div className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    name="shipping-service"
                                    checked={selectedService?.MA_DV_CHINH === s.MA_DV_CHINH}
                                    onChange={() => handleSelect(s)}
                                    className="accent-black"
                                />
                                <div>
                                    <p className="text-sm font-medium">{s.SERVICE_NAME}</p>
                                    <p className="text-xs text-gray-400">{s.THOI_GIAN_PHAT_DU_KIEN || 'Giao hàng tiêu chuẩn'}</p>
                                </div>
                            </div>
                            <span className="text-sm font-semibold">{s.MONEY_TOTAL?.toLocaleString('vi-VN')}đ</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}