// src/components/shipment/AddressSelector.jsx
import { useEffect, useState } from 'react';
import { shipmentService } from '../../services/shipmentService';

export default function AddressSelector({ onChange }) {
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedWard, setSelectedWard] = useState('');
    const [address, setAddress] = useState('');

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        shipmentService.getProvinces().then(setProvinces);
    }, []);

    const handleProvinceChange = async (e) => {
        const provinceId = e.target.value;
        setSelectedProvince(provinceId);
        setSelectedDistrict('');
        setSelectedWard('');
        setDistricts([]);
        setWards([]);
        if (provinceId) {
            setLoading(true);
            const data = await shipmentService.getDistricts(provinceId);
            setDistricts(data);
            setLoading(false);
        }
        notifyParent(provinceId, '', '', address);
    };

    const handleDistrictChange = async (e) => {
        const districtId = e.target.value;
        setSelectedDistrict(districtId);
        setSelectedWard('');
        setWards([]);
        if (districtId) {
            setLoading(true);
            const data = await shipmentService.getWards(districtId);
            setWards(data);
            setLoading(false);
        }
        notifyParent(selectedProvince, districtId, '', address);
    };

    const handleWardChange = (e) => {
        const wardId = e.target.value;
        setSelectedWard(wardId);
        notifyParent(selectedProvince, selectedDistrict, wardId, address);
    };

    const handleAddressChange = (e) => {
        setAddress(e.target.value);
        notifyParent(selectedProvince, selectedDistrict, selectedWard, e.target.value);
    };

    const notifyParent = (province, district, ward, addr) => {
        if (!onChange) return;
        const provinceObj = provinces.find(p => String(p.PROVINCE_ID) === String(province));
        const districtObj = districts.find(d => String(d.DISTRICT_ID) === String(district));
        const wardObj = wards.find(w => String(w.WARDS_ID) === String(ward));
        onChange({
            provinceId: province ? Number(province) : null,
            provinceName: provinceObj?.PROVINCE_NAME || '',
            districtId: district ? Number(district) : null,
            districtName: districtObj?.DISTRICT_NAME || '',
            wardId: ward ? Number(ward) : null,
            wardName: wardObj?.WARDS_NAME || '',
            address: addr,
        });
    };

    const selectClass =
        'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100';

    return (
        <div className="space-y-3">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh / Thành phố</label>
                <select className={selectClass} value={selectedProvince} onChange={handleProvinceChange}>
                    <option value="">-- Chọn tỉnh/thành --</option>
                    {provinces.map((p) => (
                        <option key={p.PROVINCE_ID} value={p.PROVINCE_ID}>{p.PROVINCE_NAME}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quận / Huyện</label>
                <select className={selectClass} value={selectedDistrict} onChange={handleDistrictChange} disabled={!selectedProvince || loading}>
                    <option value="">-- Chọn quận/huyện --</option>
                    {districts.map((d) => (
                        <option key={d.DISTRICT_ID} value={d.DISTRICT_ID}>{d.DISTRICT_NAME}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phường / Xã</label>
                <select className={selectClass} value={selectedWard} onChange={handleWardChange} disabled={!selectedDistrict || loading}>
                    <option value="">-- Chọn phường/xã --</option>
                    {wards.map((w) => (
                        <option key={w.WARDS_ID} value={w.WARDS_ID}>{w.WARDS_NAME}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ cụ thể</label>
                <input
                    type="text"
                    className={selectClass}
                    placeholder="Số nhà, tên đường..."
                    value={address}
                    onChange={handleAddressChange}
                />
            </div>
        </div>
    );
}