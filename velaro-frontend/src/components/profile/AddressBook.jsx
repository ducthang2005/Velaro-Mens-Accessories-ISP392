import { useState, useEffect } from "react";
import Select from "react-select";
import { Plus, MapPin, Trash2, Edit3, Check, Star, X } from "lucide-react";
import { toast } from "react-toastify";
import addressService from "../../services/addressService";
import { shipmentService } from "../../services/shipmentService";

export default function AddressBook({ user, profile }) {
    const userEmail = user?.email || profile?.email || "";
    const [addresses, setAddresses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);

    // GHN data
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);
    const [loadingGHN, setLoadingGHN] = useState(false);

    // Form data
    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        province: null,
        district: null,
        ward: null,
        detailAddress: "",
        isDefault: false,
    });
    const [formErrors, setFormErrors] = useState({});

    // Load addresses
    const loadAddresses = () => {
        let list = addressService.getAddresses(userEmail);
        // Nếu chưa có địa chỉ nào trong sổ, khởi tạo từ profile hiện tại nếu có
        if (list.length === 0 && profile?.address) {
            const initial = {
                id: `addr_${Date.now()}`,
                fullName: profile.fullName || user?.fullName || "Khách hàng",
                phone: profile.phone || "",
                address: profile.address,
                fullAddressText: profile.address,
                detailAddress: profile.address,
                isDefault: true,
            };
            addressService.saveAddress(userEmail, initial, false);
            list = [initial];
        }
        setAddresses(list);
    };

    useEffect(() => {
        if (userEmail) {
            loadAddresses();
        }
    }, [userEmail, profile]);

    // Load GHN Provinces
    useEffect(() => {
        shipmentService.getProvinces().then((data) => {
            setProvinces(data || []);
        });
    }, []);

    const openAddModal = () => {
        setEditingAddress(null);
        setForm({
            fullName: profile?.fullName || "",
            phone: profile?.phone || "",
            province: null,
            district: null,
            ward: null,
            detailAddress: "",
            isDefault: addresses.length === 0,
        });
        setDistricts([]);
        setWards([]);
        setFormErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = async (addr) => {
        setEditingAddress(addr);
        setForm({
            fullName: addr.fullName || "",
            phone: addr.phone || "",
            province: addr.province || null,
            district: addr.district || null,
            ward: addr.ward || null,
            detailAddress: addr.detailAddress || addr.address || "",
            isDefault: Boolean(addr.isDefault),
        });
        setFormErrors({});

        // Nạp districts & wards tương ứng nếu có
        if (addr.province?.ProvinceID) {
            try {
                const distList = await shipmentService.getDistricts(addr.province.ProvinceID);
                setDistricts(distList || []);
                if (addr.district?.DistrictID) {
                    const wardList = await shipmentService.getWards(addr.district.DistrictID);
                    setWards(wardList || []);
                }
            } catch (err) {
                console.error(err);
            }
        }
        setIsModalOpen(true);
    };

    const handleProvinceChange = async (option) => {
        const prov = option?.original || null;
        setForm((prev) => ({
            ...prev,
            province: prov,
            district: null,
            ward: null,
        }));
        setDistricts([]);
        setWards([]);

        if (prov?.ProvinceID) {
            setLoadingGHN(true);
            try {
                const data = await shipmentService.getDistricts(prov.ProvinceID);
                setDistricts(data || []);
            } finally {
                setLoadingGHN(false);
            }
        }
    };

    const handleDistrictChange = async (option) => {
        const dist = option?.original || null;
        setForm((prev) => ({
            ...prev,
            district: dist,
            ward: null,
        }));
        setWards([]);

        if (dist?.DistrictID) {
            setLoadingGHN(true);
            try {
                const data = await shipmentService.getWards(dist.DistrictID);
                setWards(data || []);
            } finally {
                setLoadingGHN(false);
            }
        }
    };

    const handleWardChange = (option) => {
        setForm((prev) => ({
            ...prev,
            ward: option?.original || null,
        }));
    };

    const validate = () => {
        const errors = {};
        if (!form.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên.";
        const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
        if (!form.phone.trim() || !phoneRegex.test(form.phone.trim())) {
            errors.phone = "Số điện thoại không hợp lệ (10 số).";
        }
        if (!form.province) errors.province = "Vui lòng chọn Tỉnh/Thành phố.";
        if (!form.district) errors.district = "Vui lòng chọn Quận/Huyện.";
        if (!form.ward) errors.ward = "Vui lòng chọn Phường/Xã.";
        if (!form.detailAddress.trim()) errors.detailAddress = "Vui lòng nhập địa chỉ cụ thể.";

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const fullText = [
            form.detailAddress.trim(),
            form.ward?.WardName,
            form.district?.DistrictName,
            form.province?.ProvinceName,
        ]
            .filter(Boolean)
            .join(", ");

        const payload = {
            id: editingAddress?.id,
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            province: form.province,
            district: form.district,
            ward: form.ward,
            detailAddress: form.detailAddress.trim(),
            address: fullText,
            fullAddressText: fullText,
            isDefault: form.isDefault,
        };

        await addressService.saveAddress(userEmail, payload, true);
        toast.success(editingAddress ? "Cập nhật địa chỉ thành công!" : "Thêm địa chỉ mới thành công!");
        setIsModalOpen(false);
        loadAddresses();
    };

    const handleDelete = (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa địa chỉ này?")) return;
        addressService.deleteAddress(userEmail, id);
        toast.info("Đã xóa địa chỉ.");
        loadAddresses();
    };

    const handleSetDefault = async (id) => {
        await addressService.setDefaultAddress(userEmail, id);
        toast.success("Đã đặt làm địa chỉ mặc định!");
        loadAddresses();
    };

    const customSelectStyles = {
        control: (provided) => ({
            ...provided,
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-color)",
            color: "var(--text-primary)",
            borderRadius: "0.5rem",
            padding: "2px",
            fontSize: "13px",
            boxShadow: "none",
            "&:hover": { borderColor: "var(--color-gold, #a77d45)" },
        }),
        menu: (provided) => ({
            ...provided,
            backgroundColor: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            zIndex: 9999,
            fontSize: "13px",
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isSelected
                ? "var(--color-gold, #a77d45)"
                : state.isFocused
                ? "var(--bg-tertiary)"
                : "transparent",
            color: state.isSelected ? "#000" : "var(--text-primary)",
            cursor: "pointer",
        }),
        singleValue: (provided) => ({
            ...provided,
            color: "var(--text-primary)",
        }),
    };

    return (
        <div className="w-full text-textPrimary">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div>
                    <h3 className="text-lg font-bold">Sổ địa chỉ của tôi</h3>
                    <p className="text-xs text-textSecondary mt-0.5">
                        Quản lý các địa chỉ nhận hàng để thanh toán nhanh chóng hơn.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-textPrimary text-primary rounded-xl text-xs font-semibold hover:bg-accentGold hover:text-black transition-all shadow-xs cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    <span>Thêm địa chỉ mới</span>
                </button>
            </div>

            {/* Danh sách địa chỉ */}
            {addresses.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-borderColor rounded-2xl bg-secondary/30">
                    <MapPin className="w-10 h-10 mx-auto text-textMuted mb-2 opacity-50" />
                    <p className="text-sm font-semibold text-textSecondary">Chưa có địa chỉ nào trong sổ.</p>
                    <p className="text-xs text-textMuted mt-1">Hãy thêm địa chỉ giao hàng để tiện cho việc mua sắm nhé!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {addresses.map((addr) => (
                        <div
                            key={addr.id}
                            className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                                addr.isDefault
                                    ? "bg-secondary/70 border-accentGold/70 shadow-xs ring-1 ring-accentGold/30"
                                    : "bg-secondary/40 border-borderColor/70 hover:border-borderColor"
                            }`}
                        >
                            <div className="flex items-start justify-between flex-wrap gap-2">
                                <div className="space-y-1 flex-1 min-w-[240px]">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span className="font-bold text-sm text-textPrimary">{addr.fullName}</span>
                                        <span className="text-xs text-textSecondary font-mono border-l border-borderColor pl-2.5">
                                            {addr.phone}
                                        </span>
                                        {addr.isDefault && (
                                            <span className="inline-flex items-center gap-1 bg-accentGold text-black text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-2xs">
                                                <Star className="w-3 h-3 fill-current" /> Mặc định
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-textSecondary leading-relaxed pt-1">
                                        {addr.fullAddressText || addr.address}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 pt-1 sm:pt-0">
                                    {!addr.isDefault && (
                                        <button
                                            type="button"
                                            onClick={() => handleSetDefault(addr.id)}
                                            className="text-xs text-textSecondary hover:text-accentGold font-medium px-2 py-1 rounded transition hover:bg-tertiary"
                                        >
                                            Thiết lập mặc định
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(addr)}
                                        className="p-1.5 text-textSecondary hover:text-textPrimary rounded-lg hover:bg-tertiary transition"
                                        title="Chỉnh sửa"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                    </button>
                                    {!addr.isDefault && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(addr.id)}
                                            className="p-1.5 text-red-500 hover:text-red-600 rounded-lg hover:bg-red-500/10 transition"
                                            title="Xóa"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Thêm / Chỉnh sửa Địa chỉ */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
                    <div className="w-full max-w-lg bg-primary border border-borderColor rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg text-textSecondary hover:text-textPrimary hover:bg-tertiary transition"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h4 className="text-lg font-bold mb-1">
                            {editingAddress ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ nhận hàng"}
                        </h4>
                        <p className="text-xs text-textSecondary mb-5">
                            Điền đầy đủ thông tin để bưu tá giao hàng chính xác đến bạn.
                        </p>

                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                        Họ và tên <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={form.fullName}
                                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                        placeholder="Nguyễn Văn A"
                                        className="w-full bg-secondary border border-borderColor rounded-lg px-3 py-2 text-xs text-textPrimary outline-none focus:border-accentGold"
                                    />
                                    {formErrors.fullName && <p className="text-red-500 text-[11px] mt-1">{formErrors.fullName}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                        Số điện thoại <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        placeholder="0912345678"
                                        className="w-full bg-secondary border border-borderColor rounded-lg px-3 py-2 text-xs text-textPrimary outline-none focus:border-accentGold font-mono"
                                    />
                                    {formErrors.phone && <p className="text-red-500 text-[11px] mt-1">{formErrors.phone}</p>}
                                </div>
                            </div>

                            {/* Dropdowns GHN */}
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                        Tỉnh / Thành phố <span className="text-red-500">*</span>
                                    </label>
                                    <Select
                                        value={form.province ? { value: form.province.ProvinceID, label: form.province.ProvinceName } : null}
                                        onChange={handleProvinceChange}
                                        options={provinces.map((p) => ({ value: p.ProvinceID, label: p.ProvinceName, original: p }))}
                                        placeholder="Chọn Tỉnh / Thành phố"
                                        styles={customSelectStyles}
                                        isSearchable
                                    />
                                    {formErrors.province && <p className="text-red-500 text-[11px] mt-1">{formErrors.province}</p>}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                            Quận / Huyện <span className="text-red-500">*</span>
                                        </label>
                                        <Select
                                            value={form.district ? { value: form.district.DistrictID, label: form.district.DistrictName } : null}
                                            onChange={handleDistrictChange}
                                            options={districts.map((d) => ({ value: d.DistrictID, label: d.DistrictName, original: d }))}
                                            placeholder="Chọn Quận / Huyện"
                                            styles={customSelectStyles}
                                            isDisabled={!form.province || loadingGHN}
                                            isSearchable
                                        />
                                        {formErrors.district && <p className="text-red-500 text-[11px] mt-1">{formErrors.district}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                            Phường / Xã <span className="text-red-500">*</span>
                                        </label>
                                        <Select
                                            value={form.ward ? { value: form.ward.WardCode, label: form.ward.WardName } : null}
                                            onChange={handleWardChange}
                                            options={wards.map((w) => ({ value: w.WardCode, label: w.WardName, original: w }))}
                                            placeholder="Chọn Phường / Xã"
                                            styles={customSelectStyles}
                                            isDisabled={!form.district || loadingGHN}
                                            isSearchable
                                        />
                                        {formErrors.ward && <p className="text-red-500 text-[11px] mt-1">{formErrors.ward}</p>}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                    Địa chỉ chi tiết (Số nhà, tên đường...) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.detailAddress}
                                    onChange={(e) => setForm({ ...form, detailAddress: e.target.value })}
                                    placeholder="VD: 101 Nguyễn Chí Thanh, Tòa S1..."
                                    className="w-full bg-secondary border border-borderColor rounded-lg px-3 py-2 text-xs text-textPrimary outline-none focus:border-accentGold"
                                />
                                {formErrors.detailAddress && (
                                    <p className="text-red-500 text-[11px] mt-1">{formErrors.detailAddress}</p>
                                )}
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
                                <input
                                    type="checkbox"
                                    checked={form.isDefault}
                                    onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                                    className="rounded border-borderColor text-accentGold focus:ring-accentGold h-4 w-4"
                                />
                                <span className="text-xs text-textSecondary font-medium">Đặt làm địa chỉ nhận hàng mặc định</span>
                            </label>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-borderColor">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-borderColor hover:bg-tertiary transition cursor-pointer"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-accentGold text-black hover:bg-accentHover transition shadow-sm cursor-pointer"
                                >
                                    Lưu địa chỉ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

