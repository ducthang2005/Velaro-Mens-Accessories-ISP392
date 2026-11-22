import { useState, useEffect } from "react";
import Select from "react-select";
import { Plus, MapPin, Trash2, Edit3, Star, X } from "lucide-react";
import { toast } from "react-toastify";
import addressService from "../../services/addressService";
import { shipmentService } from "../../services/shipmentService";
import { formatTwoTierAddress, vnSelectFilterOption, normalizeVN } from "../../constants/vnAdminMergerMap";
import AddressDetailInput from "../shipment/AddressDetailInput";
import AddressMismatchModal from "../shipment/AddressMismatchModal";

export default function AddressBook({ user, profile }) {
    const userEmail = user?.email || profile?.email || "";
    const [addresses, setAddresses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);

    // Dữ liệu Tỉnh/Thành 2 cấp (34 tỉnh mới) và Phường/Xã
    const [mergedProvinces, setMergedProvinces] = useState([]);
    const [wards, setWards] = useState([]);
    const [loadingWards, setLoadingWards] = useState(false);

    // Form data 2 cấp
    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        mergedProvince: null,
        ward: null,
        detailAddress: "",
        isDefault: false,
    });
    const [formErrors, setFormErrors] = useState({});
    const [verifying, setVerifying] = useState(false);
    const [suggestionMeta, setSuggestionMeta] = useState(null);
    const [mismatchModal, setMismatchModal] = useState({ open: false, result: null });

    // Tải danh sách địa chỉ và tự động phục hồi địa chỉ 2 cấp chuẩn
    const loadAddresses = async () => {
        const list = await addressService.healAddresses(userEmail, {
            fullName: profile?.fullName || user?.fullName || "Khách hàng",
            phone: profile?.phone || "",
            address: profile?.address || "",
        });
        setAddresses(list);
    };

    useEffect(() => {
        if (userEmail) {
            loadAddresses();
        }
    }, [userEmail, profile]);

    // Tải danh sách 34 Tỉnh/Thành phố mới
    useEffect(() => {
        shipmentService.getMergedProvinces().then((data) => {
            setMergedProvinces(data || []);
        });
    }, []);

    const openAddModal = () => {
        setEditingAddress(null);
        setForm({
            fullName: profile?.fullName || "",
            phone: profile?.phone || "",
            mergedProvince: null,
            ward: null,
            detailAddress: "",
            isDefault: addresses.length === 0,
        });
        setWards([]);
        setFormErrors({});
        setSuggestionMeta(null);
        setMismatchModal({ open: false, result: null });
        setIsModalOpen(true);
    };

    const openEditModal = async (addr) => {
        setEditingAddress(addr);
        let matchedProv = addr.mergedProvince || null;
        if (matchedProv && mergedProvinces.length > 0) {
            const normP = normalizeVN(matchedProv.name || matchedProv.id || "");
            const foundP = mergedProvinces.find(
                (p) => normalizeVN(p.name) === normP || normalizeVN(p.id) === normP
            );
            if (foundP) matchedProv = foundP;
        }

        setForm({
            fullName: addr.fullName || "",
            phone: addr.phone || "",
            mergedProvince: matchedProv,
            ward: addr.ward || null,
            detailAddress: addr.detailAddress || addr.address || "",
            isDefault: Boolean(addr.isDefault),
        });
        setFormErrors({});
        setSuggestionMeta(null);
        setMismatchModal({ open: false, result: null });

        // Tải danh sách Phường/Xã mới của tỉnh tương ứng
        if (matchedProv) {
            setLoadingWards(true);
            try {
                const wardList = await shipmentService.getWardsByMergedProvince(matchedProv);
                setWards(wardList || []);
                if (addr.ward && wardList?.length) {
                    const normW = normalizeVN(addr.ward.WardName || addr.ward.name || "");
                    if (normW) {
                        const matchedW =
                            wardList.find((w) => w.code && w.code === addr.ward.code) ||
                            wardList.find((w) => normalizeVN(w.WardName) === normW) ||
                            wardList.find((w) =>
                                (w.oldUnits || []).some((u) => normalizeVN(u).includes(normW))
                            );
                        if (matchedW) {
                            setForm((prev) => ({ ...prev, ward: matchedW }));
                        }
                    }
                }
            } catch (err) {
                console.error("Lỗi tải phường xã khi chỉnh sửa:", err);
            } finally {
                setLoadingWards(false);
            }
        }
        setIsModalOpen(true);
    };

    const handleProvinceChange = async (option) => {
        const prov = option?.original || null;
        setForm((prev) => ({
            ...prev,
            mergedProvince: prov,
            ward: null,
        }));
        setWards([]);

        if (prov) {
            setLoadingWards(true);
            try {
                const wardList = await shipmentService.getWardsByMergedProvince(prov);
                setWards(wardList || []);
            } catch (err) {
                console.error("Lỗi lấy danh sách phường xã:", err);
            } finally {
                setLoadingWards(false);
            }
        }
    };

    const handleWardChange = (option) => {
        setForm((prev) => ({
            ...prev,
            ward: option?.original || null,
        }));
    };

    const persistAddressRecord = async () => {
        const twoTier = formatTwoTierAddress({
            detailAddress: form.detailAddress,
            ward: form.ward,
            mergedProvince: form.mergedProvince,
        });

        const payload = {
            id: editingAddress?.id,
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            mergedProvince: form.mergedProvince,
            ward: form.ward,
            district: { DistrictID: form.ward?.DistrictID, DistrictName: form.ward?.DistrictName },
            province: { ProvinceID: form.ward?.ProvinceID, ProvinceName: form.ward?.ProvinceName },
            detailAddress: form.detailAddress.trim(),
            address: twoTier.newAddress,
            fullAddressText: twoTier.newAddress,
            newAddressText: twoTier.newAddress,
            oldAddressText: twoTier.oldAddress,
            isDefault: form.isDefault,
        };

        await addressService.saveAddress(userEmail, payload, true);
        toast.success(editingAddress ? "Cập nhật địa chỉ thành công!" : "Thêm địa chỉ mới thành công!");
        setIsModalOpen(false);
        loadAddresses();
    };

    const handleSelectDetailSuggestion = async (item) => {
        const meta = item.magicKey ? { magicKey: item.magicKey, fullText: item.fullText } : null;
        setSuggestionMeta(meta);

        if (!item.inSelectedArea && form.mergedProvince && form.ward) {
            setVerifying(true);
            try {
                const res = await shipmentService.verifyAddress({
                    provinceId: form.mergedProvince.id,
                    provinceName: form.mergedProvince.name,
                    wardCode: form.ward.code || form.ward.WardCode,
                    wardName: form.ward.WardName,
                    detailAddress: item.detailAddress || item.primaryText || "",
                    magicKey: item.magicKey || "",
                    suggestedFullText: item.fullText || "",
                });
                if (res?.status === "MISMATCH") {
                    setMismatchModal({ open: true, result: res });
                }
            } catch (err) {
                console.warn("Lỗi kiểm tra gợi ý địa chỉ:", err);
            } finally {
                setVerifying(false);
            }
        }
    };

    const handleApplySuggestedArea = async (result) => {
        const targetProv = mergedProvinces.find((p) => p.id === result.detectedProvinceId);
        if (!targetProv) {
            setMismatchModal({ open: false, result: null });
            return;
        }
        setLoadingWards(true);
        try {
            const wardList = await shipmentService.getWardsByMergedProvince(targetProv);
            setWards(wardList || []);
            const targetWard =
                wardList.find((w) => w.code === result.detectedWardCode) ||
                wardList.find((w) => normalizeVN(w.WardName) === normalizeVN(result.detectedWard));

            setForm((prev) => ({
                ...prev,
                mergedProvince: targetProv,
                ward: targetWard || null,
            }));
            setSuggestionMeta(null);
        } catch (err) {
            console.error("Lỗi đổi sang khu vực gợi ý:", err);
        } finally {
            setLoadingWards(false);
            setMismatchModal({ open: false, result: null });
        }
    };

    const validate = () => {
        const errors = {};
        if (!form.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên.";
        const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
        if (!form.phone.trim() || !phoneRegex.test(form.phone.trim())) {
            errors.phone = "Số điện thoại không hợp lệ (10 số).";
        }
        if (!form.mergedProvince) errors.province = "Vui lòng chọn Tỉnh/Thành phố.";
        if (!form.ward) errors.ward = "Vui lòng chọn Phường/Xã.";
        if (!form.detailAddress.trim()) errors.detailAddress = "Vui lòng nhập địa chỉ cụ thể.";

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setVerifying(true);
        try {
            const res = await shipmentService.verifyAddress({
                provinceId: form.mergedProvince?.id || "",
                provinceName: form.mergedProvince?.name || "",
                wardCode: form.ward?.code || form.ward?.WardCode || "",
                wardName: form.ward?.WardName || "",
                detailAddress: form.detailAddress.trim(),
                magicKey: suggestionMeta?.magicKey || "",
                suggestedFullText: suggestionMeta?.fullText || "",
            });

            if (res?.status === "MISMATCH" || res?.status === "NOT_FOUND") {
                setMismatchModal({ open: true, result: res });
                return;
            }
        } catch (err) {
            console.warn("Lỗi gọi API kiểm tra địa chỉ, tiếp tục lưu:", err);
        } finally {
            setVerifying(false);
        }

        await persistAddressRecord();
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
                        Quản lý các địa chỉ nhận hàng của bạn.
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
                                <div className="space-y-1.5 flex-1 min-w-[240px]">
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

                                    {/* Địa chỉ nhận hàng */}
                                    <div className="flex items-start gap-1.5 pt-0.5 text-xs text-textPrimary leading-relaxed">
                                        <MapPin className="w-3.5 h-3.5 text-accentGold shrink-0 mt-0.5" />
                                        <span>
                                            <strong className="text-textSecondary font-semibold">Địa chỉ: </strong>
                                            {addr.newAddressText || addr.fullAddressText || addr.address}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-1 sm:pt-0">
                                    {!addr.isDefault && (
                                        <button
                                            type="button"
                                            onClick={() => handleSetDefault(addr.id)}
                                            className="text-xs text-textSecondary hover:text-accentGold font-medium px-2 py-1 rounded transition hover:bg-tertiary cursor-pointer"
                                        >
                                            Thiết lập mặc định
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(addr)}
                                        className="p-1.5 text-textSecondary hover:text-textPrimary rounded-lg hover:bg-tertiary transition cursor-pointer"
                                        title="Chỉnh sửa"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                    </button>
                                    {!addr.isDefault && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(addr.id)}
                                            className="p-1.5 text-red-500 hover:text-red-600 rounded-lg hover:bg-red-500/10 transition cursor-pointer"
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

            {/* Modal Thêm / Chỉnh sửa Địa chỉ 2 cấp */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
                    <div className="w-full max-w-lg bg-primary border border-borderColor rounded-2xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 p-1.5 rounded-lg text-textSecondary hover:text-textPrimary hover:bg-tertiary transition cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h4 className="text-lg font-bold mb-4">
                            {editingAddress ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ nhận hàng"}
                        </h4>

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

                            {/* Dropdowns 2 cấp (Tỉnh/Thành -> Phường/Xã) */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                        Tỉnh / Thành phố <span className="text-red-500">*</span>
                                    </label>
                                    <Select
                                        value={form.mergedProvince ? { value: form.mergedProvince.id, label: form.mergedProvince.name, original: form.mergedProvince } : null}
                                        onChange={handleProvinceChange}
                                        options={mergedProvinces.map((p) => ({
                                            value: p.id,
                                            label: p.name,
                                            searchText: (p.oldProvinces || []).join(" "),
                                            original: p,
                                        }))}
                                        filterOption={vnSelectFilterOption}
                                        placeholder="Chọn Tỉnh / Thành phố"
                                        styles={customSelectStyles}
                                        isSearchable
                                    />
                                    {formErrors.province && <p className="text-red-500 text-[11px] mt-1">{formErrors.province}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                        Phường / Xã <span className="text-red-500">*</span>
                                    </label>
                                    <Select
                                        value={
                                            form.ward
                                                ? {
                                                      value: form.ward.value || `${form.ward.code || ""}_${form.ward.DistrictID}_${form.ward.WardCode}`,
                                                      label: form.ward.shortLabel || form.ward.WardName,
                                                      shortLabel: form.ward.shortLabel || form.ward.WardName,
                                                      original: form.ward,
                                                  }
                                                : null
                                        }
                                        onChange={handleWardChange}
                                        options={wards.map((w) => ({
                                            value: w.value || `${w.code || ""}_${w.DistrictID}_${w.WardCode}`,
                                            label: w.WardName,
                                            shortLabel: w.WardName,
                                            searchText: w.searchText || `${w.WardName} ${w.DistrictName || ''} ${w.ProvinceName || ''} ${w.mergerDetails || ""}`,
                                            original: w,
                                        }))}
                                        filterOption={vnSelectFilterOption}
                                        formatOptionLabel={(opt, { context }) => {
                                            const w = opt.original;
                                            if (context === "value" || !w) {
                                                return <span>{opt.shortLabel || opt.label}</span>;
                                            }
                                            return (
                                                <div className="py-0.5 leading-snug">
                                                    <div className="font-semibold text-xs">
                                                        {w.WardName}
                                                    </div>
                                                </div>
                                            );
                                        }}
                                        placeholder={loadingWards ? "Đang tải danh sách..." : "Chọn hoặc gõ tìm Phường / Xã"}
                                        styles={customSelectStyles}
                                        isDisabled={!form.mergedProvince || loadingWards}
                                        isSearchable
                                        noOptionsMessage={() => loadingWards ? "Đang tải danh sách..." : "Không tìm thấy phường/xã"}
                                    />
                                    {formErrors.ward && <p className="text-red-500 text-[11px] mt-1">{formErrors.ward}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1">
                                    Địa chỉ chi tiết (Số nhà, tên đường...) <span className="text-red-500">*</span>
                                </label>
                                <AddressDetailInput
                                    value={form.detailAddress}
                                    onChange={(val) => {
                                        setSuggestionMeta(null);
                                        setForm((prev) => ({ ...prev, detailAddress: val }));
                                    }}
                                    onSelectSuggestion={handleSelectDetailSuggestion}
                                    selectedProvince={form.mergedProvince}
                                    selectedWard={form.ward}
                                    placeholder="VD: 454 – 456 đường 30/4..."
                                    className="w-full bg-secondary border border-borderColor rounded-lg px-3 py-2 text-xs text-textPrimary outline-none focus:border-accentGold"
                                />
                                {formErrors.detailAddress && (
                                    <p className="text-red-500 text-[11px] mt-1">{formErrors.detailAddress}</p>
                                )}
                            </div>

                            {/* Hộp Preview địa chỉ */}
                            {form.ward && form.mergedProvince && (
                                <div className="p-3.5 rounded-xl bg-tertiary/60 border border-borderColor text-xs animate-fadeIn">
                                    <div className="flex items-start gap-2 text-textPrimary">
                                        <MapPin className="w-3.5 h-3.5 text-accentGold shrink-0 mt-0.5" />
                                        <div>
                                            <span className="font-bold text-textPrimary">Địa chỉ: </span>
                                            <span>
                                                {formatTwoTierAddress({
                                                    detailAddress: form.detailAddress,
                                                    ward: form.ward,
                                                    mergedProvince: form.mergedProvince,
                                                }).newAddress}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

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
                                    disabled={verifying}
                                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-accentGold text-black hover:bg-accentHover transition shadow-sm cursor-pointer disabled:opacity-60"
                                >
                                    {verifying ? "Đang kiểm tra địa chỉ..." : "Lưu địa chỉ"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <AddressMismatchModal
                isOpen={mismatchModal.open}
                result={mismatchModal.result}
                detailAddress={form.detailAddress}
                onClose={() => setMismatchModal({ open: false, result: null })}
                onApplySuggestedArea={handleApplySuggestedArea}
                onForceProceed={async () => {
                    setMismatchModal({ open: false, result: null });
                    await persistAddressRecord();
                }}
            />
        </div>
    );
}
