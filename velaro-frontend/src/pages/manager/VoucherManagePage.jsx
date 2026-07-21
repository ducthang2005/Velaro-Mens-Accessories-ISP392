import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import voucherService from '../../services/voucherService';

const STATUS_OPTIONS = ['active', 'inactive'];
const DISCOUNT_TYPES = ['percentage', 'fixed'];

const emptyForm = {
    voucherCode: '',
    voucherName: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderValue: '',
    minItemQuantity: 1,
    maxDiscount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    status: 'active',
    scope: 'public',
};

const VoucherManagePage = () => {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [searchTerm, setSearchTerm] = useState("");

    const fetchVouchers = async () => {
        setLoading(true);
        try {
            const data = await voucherService.getAllVouchers();
            setVouchers(data);
        } catch {
            toast.error('Không thể tải danh sách voucher.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchVouchers(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const openCreate = () => {
        setForm(emptyForm);
        setErrors({});
        setEditId(null);
        setShowModal(true);
    };

    const openEdit = (v) => {
        setForm({
            voucherCode: v.voucherCode || '',
            voucherName: v.voucherName || '',
            discountType: v.discountType || 'percentage',
            discountValue: v.discountValue ?? '',
            minOrderValue: v.minOrderValue ?? '',
            minItemQuantity: v.minItemQuantity ?? 1,
            maxDiscount: v.maxDiscount ?? '',
            startDate: v.startDate ? v.startDate.substring(0, 16) : '',
            endDate: v.endDate ? v.endDate.substring(0, 16) : '',
            usageLimit: v.usageLimit ?? '',
            status: v.status || 'active',
            scope: v.scope || 'public',
        });
        setErrors({});
        setEditId(v.voucherId);
        setShowModal(true);
    };

    const validate = () => {
        const e = {};
        if (!form.voucherCode.trim()) e.voucherCode = 'Vui lòng nhập mã voucher';
        if (!form.voucherName.trim()) e.voucherName = 'Vui lòng nhập tên voucher';
        if (!form.discountValue || isNaN(form.discountValue) || Number(form.discountValue) <= 0)
            e.discountValue = 'Giá trị giảm phải lớn hơn 0';
        if (form.discountType === 'percentage' && Number(form.discountValue) > 100)
            e.discountValue = 'Phần trăm không được vượt quá 100';
        if (form.minOrderValue !== '' && isNaN(form.minOrderValue))
            e.minOrderValue = 'Giá trị không hợp lệ';
        if (form.minItemQuantity !== '' && (isNaN(form.minItemQuantity) || Number(form.minItemQuantity) < 1))
            e.minItemQuantity = 'Số lượng tối thiểu phải từ 1';
        if (form.maxDiscount !== '' && isNaN(form.maxDiscount))
            e.maxDiscount = 'Giá trị không hợp lệ';
        if (form.usageLimit !== '' && (isNaN(form.usageLimit) || Number(form.usageLimit) < 1))
            e.usageLimit = 'Giới hạn phải là số nguyên dương';
        if (form.startDate && form.endDate && form.startDate >= form.endDate)
            e.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        const payload = {
            voucherCode: form.voucherCode.trim().toUpperCase(),
            voucherName: form.voucherName.trim(),
            discountType: form.discountType,
            discountValue: Number(form.discountValue),
            minOrderValue: form.minOrderValue !== '' ? Number(form.minOrderValue) : 0,
            minItemQuantity: form.minItemQuantity !== '' ? Number(form.minItemQuantity) : 1,
            maxDiscount: form.maxDiscount !== '' ? Number(form.maxDiscount) : null,
            startDate: form.startDate || null,
            endDate: form.endDate || null,
            usageLimit: form.usageLimit !== '' ? Number(form.usageLimit) : null,
            status: form.status,
            scope: form.scope,
        };
        try {
            if (editId) {
                await voucherService.updateVoucher(editId, payload);
                toast.success('Cập nhật voucher thành công!');
            } else {
                await voucherService.createVoucher(payload);
                toast.success('Tạo voucher thành công!');
            }
            setShowModal(false);
            fetchVouchers();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Có lỗi xảy ra.');
        }
    };

    const handleDelete = async (id) => {
        try {
            await voucherService.deleteVoucher(id);
            toast.success('Đã xoá voucher.');
            setDeleteConfirmId(null);
            fetchVouchers();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Không thể xoá voucher.');
        }
    };

    const inputClass = "w-full bg-secondary border border-borderColor rounded-lg px-4 py-2 text-textPrimary focus:outline-none focus:border-blue-500 transition-colors";
    const labelClass = "block text-sm font-medium text-textSecondary mb-1";
    const rowHeightClass = "h-[44px] min-h-[44px]";

    const statusBadge = (status) => {
        const map = {
            active: 'bg-green-500/10 text-green-400 border border-green-500/20',
            inactive: 'bg-tertiary text-textSecondary border border-borderColor',
            Expired: 'bg-red-500/10 text-red-400 border border-red-500/20',
        };
        const textMap = {
            active: 'Hoạt động',
            inactive: 'Ngưng dùng',
            Expired: 'Hết hạn',
        };
        return (
            <span className={`px-2 py-1 rounded text-xs font-medium border whitespace-nowrap ${map[status] || 'bg-tertiary text-textSecondary border-borderColor'}`}>
                {textMap[status] || status}
            </span>
        );
    };

    const scopeBadge = (scope) => {
        const isTargeted = scope === 'targeted';
        return (
            <span className={`px-2 py-1 rounded text-xs font-medium border whitespace-nowrap ${isTargeted ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                {isTargeted ? 'Chỉ định riêng' : 'Công khai'}
            </span>
        );
    };

    const filteredVouchers = vouchers.filter((v) => {
        const term = searchTerm.trim().toLowerCase();

        if (!term) return true;

        return (
            (v.voucherCode || "")
                .toLowerCase()
                .includes(term) ||
            (v.voucherName || "")
                .toLowerCase()
                .includes(term)
        );
    });

    const totalPages = Math.ceil(
        filteredVouchers.length / itemsPerPage
    );

    const currentVouchers = filteredVouchers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">

                <h1 className="text-2xl font-bold text-textPrimary">Quản lý voucher</h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{filteredVouchers.length}</span> voucher
                </div>

                <button
                    onClick={openCreate}
                    className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg flex items-center gap-2"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 4v16m8-8H4"
                        />
                    </svg>
                    Tạo voucher
                </button>
            </div>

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
                        placeholder="Tìm theo mã hoặc tên voucher..."
                        className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
                </div>
            ) : vouchers.length === 0 ? (
                <div className="text-center py-20 text-textSecondary">
                    <p className="text-4xl mb-3">🎟️</p>
                    <p className="font-medium">Chưa có voucher nào. Tạo voucher đầu tiên!</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                        <table className="w-full table-fixed text-sm text-textSecondary">
                            <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                                <tr>
                                    <th className="w-14 px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">ID</th>
                                    <th className="w-[11%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Tên</th>
                                    <th className="w-[9%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Loại</th>
                                    <th className="w-[12%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Giá trị</th>
                                    <th className="w-[10%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Tối thiểu</th>
                                    <th className="w-[9%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Hạn dùng</th>
                                    <th className="w-[8%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Đã dùng</th>
                                    <th className="w-[9%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Trạng thái</th>
                                    <th className="w-[11%] px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap">Phạm vi</th>
                                    <th className="w-20 px-4 py-3 text-left font-medium tracking-wider whitespace-nowrap"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentVouchers.map((v, i) => (
                                    <tr key={v.voucherId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                                        <td className={`px-3 py-1 align-middle font-mono font-bold text-textPrimary leading-none ${rowHeightClass}`}>{v.voucherCode}</td>
                                        <td className={`px-3 py-1 align-middle font-medium text-textSecondary leading-none truncate ${rowHeightClass}`} title={v.voucherName}>{v.voucherName}</td>
                                        <td className={`px-3 py-1 align-middle leading-none ${rowHeightClass}`}>
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${v.discountType === 'percentage' ? 'bg-blue-900/20 text-blue-400 border-blue-800' : 'bg-purple-900/20 text-purple-400 border-purple-800'}`}>
                                                {v.discountType === 'percentage' ? '%' : 'Cố định'}
                                            </span>
                                        </td>
                                        <td className={`px-3 py-1 align-middle font-semibold text-yellow-400 leading-none ${rowHeightClass}`}>
                                            {v.discountType === 'percentage'
                                                ? `${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                                : `${Number(v.discountValue).toLocaleString('vi-VN')}₫`}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>
                                            {v.minOrderValue ? `${Number(v.minOrderValue).toLocaleString('vi-VN')}₫` : '—'}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-textSecondary text-xs whitespace-nowrap leading-none ${rowHeightClass}`}>
                                            {v.endDate ? new Date(v.endDate).toLocaleDateString('vi-VN') : '—'}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-center text-textSecondary leading-none ${rowHeightClass}`}>
                                            {v.usedCount} / {v.usageLimit ?? '∞'}
                                        </td>
                                        <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>{statusBadge(v.status)}</td>
                                        <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>{scopeBadge(v.scope)}</td>
                                        <td className={`px-3 py-1 align-middle text-right leading-none ${rowHeightClass}`}>
                                            <div className="flex gap-2 justify-end items-center min-h-[24px]">
                                                <button onClick={() => openEdit(v)} className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors" title="Sửa">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                                </button>
                                                <button onClick={() => setDeleteConfirmId(v.voucherId)} className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors" title="Xóa">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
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
                </>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-primary/70 flex justify-center items-center z-50 p-4">
                    <div className="bg-tertiary p-6 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-borderColor shadow-xl">
                        <div className="flex items-center justify-between mb-4 border-b border-borderColor pb-3">
                            <h2 className="text-xl font-bold text-textPrimary">
                                {editId ? 'Chỉnh sửa Voucher' : 'Tạo Voucher mới'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-textSecondary hover:text-textPrimary transition-colors">&times;</button>
                        </div>

                        <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                            {/* Mã voucher */}
                            <div>
                                <label className={labelClass}>Mã voucher <span className="text-red-500">*</span></label>
                                <input className={inputClass} placeholder="VD: SALE10" value={form.voucherCode}
                                    onChange={e => setForm(p => ({ ...p, voucherCode: e.target.value.toUpperCase() }))} />
                                {errors.voucherCode && <p className="text-red-500 text-xs mt-1">{errors.voucherCode}</p>}
                            </div>

                            {/* Tên voucher */}
                            <div>
                                <label className={labelClass}>Tên voucher <span className="text-red-500">*</span></label>
                                <input className={inputClass} placeholder="VD: Giảm 10% đơn hàng" value={form.voucherName}
                                    onChange={e => setForm(p => ({ ...p, voucherName: e.target.value }))} />
                                {errors.voucherName && <p className="text-red-500 text-xs mt-1">{errors.voucherName}</p>}
                            </div>

                            {/* Loại giảm giá */}
                            <div>
                                <label className={labelClass}>Loại giảm giá <span className="text-red-500">*</span></label>
                                <select className={inputClass} value={form.discountType}
                                    onChange={e => setForm(p => ({ ...p, discountType: e.target.value, maxDiscount: '' }))}>
                                    <option value="percentage">Phần trăm (%)</option>
                                    <option value="fixed">Số tiền cố định (₫)</option>
                                </select>
                            </div>

                            {/* Giá trị giảm */}
                            <div>
                                <label className={labelClass}>
                                    Giá trị giảm {form.discountType === 'percentage' ? '(%)' : '(₫)'} <span className="text-red-500">*</span>
                                </label>
                                <input type="number" min="0" className={inputClass} placeholder={form.discountType === 'percentage' ? '10' : '50000'}
                                    value={form.discountValue} onChange={e => setForm(p => ({ ...p, discountValue: e.target.value }))} />
                                {errors.discountValue && <p className="text-red-500 text-xs mt-1">{errors.discountValue}</p>}
                            </div>

                            {/* Đơn tối thiểu */}
                            <div>
                                <label className={labelClass}>Đơn tối thiểu (₫)</label>
                                <input type="number" min="0" className={inputClass} placeholder="0 = không giới hạn"
                                    value={form.minOrderValue} onChange={e => setForm(p => ({ ...p, minOrderValue: e.target.value }))} />
                                {errors.minOrderValue && <p className="text-red-500 text-xs mt-1">{errors.minOrderValue}</p>}
                            </div>

                            {/* Số lượng SP tối thiểu */}
                            <div>
                                <label className={labelClass}>Số lượng SP tối thiểu</label>
                                <input type="number" min="1" className={inputClass} placeholder="Mặc định = 1"
                                    value={form.minItemQuantity} onChange={e => setForm(p => ({ ...p, minItemQuantity: e.target.value }))} />
                                {errors.minItemQuantity && <p className="text-red-500 text-xs mt-1">{errors.minItemQuantity}</p>}
                            </div>

                            {/* Giảm tối đa (chỉ khi %) */}
                            {form.discountType === 'percentage' && (
                                <div>
                                    <label className={labelClass}>Giảm tối đa (₫)</label>
                                    <input type="number" min="0" className={inputClass} placeholder="Để trống = không giới hạn"
                                        value={form.maxDiscount} onChange={e => setForm(p => ({ ...p, maxDiscount: e.target.value }))} />
                                    {errors.maxDiscount && <p className="text-red-500 text-xs mt-1">{errors.maxDiscount}</p>}
                                </div>
                            )}

                            {/* Ngày bắt đầu */}
                            <div>
                                <label className={labelClass}>Ngày bắt đầu</label>
                                <input type="datetime-local" className={inputClass} value={form.startDate}
                                    onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
                            </div>

                            {/* Ngày kết thúc */}
                            <div>
                                <label className={labelClass}>Ngày kết thúc</label>
                                <input type="datetime-local" className={inputClass} value={form.endDate}
                                    onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
                                {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>}
                            </div>

                            {/* Giới hạn dùng */}
                            <div>
                                <label className={labelClass}>Giới hạn số lần dùng</label>
                                <input type="number" min="1" className={inputClass} placeholder="Để trống = không giới hạn"
                                    value={form.usageLimit} onChange={e => setForm(p => ({ ...p, usageLimit: e.target.value }))} />
                                {errors.usageLimit && <p className="text-red-500 text-xs mt-1">{errors.usageLimit}</p>}
                            </div>

                            {/* Trạng thái */}
                            <div>
                                <label className={labelClass}>Trạng thái</label>
                                <select className={inputClass} value={form.status}
                                    onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                                    <option value="active">Hoạt động</option>
                                    <option value="inactive">Ngưng dùng</option>
                                </select>
                            </div>

                            {/* Phạm vi áp dụng */}
                            <div>
                                <label className={labelClass}>Phạm vi áp dụng</label>
                                <select className={inputClass} value={form.scope}
                                    onChange={e => setForm(p => ({ ...p, scope: e.target.value }))}>
                                    <option value="public">Công khai (ai cũng dùng được)</option>
                                    <option value="targeted">Chỉ định riêng (theo từng khách hàng)</option>
                                </select>
                                {form.scope === 'targeted' && (
                                    <p className="text-xs text-orange-400 mt-1">
                                        Lưu ý: voucher chỉ định riêng cần được gán cho khách hàng cụ thể (qua hệ thống tự động, VD: voucher sinh nhật) thì mới sử dụng được.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-borderColor">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-textSecondary hover:text-textPrimary hover:bg-tertiary rounded-lg transition-colors">
                                Huỷ
                            </button>
                            <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 text-textPrimary px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20">
                                {editId ? 'Lưu thay đổi' : 'Thêm mới'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 bg-primary/70 flex justify-center items-center z-50 p-4">
                    <div className="bg-tertiary rounded-xl shadow-xl p-6 w-full max-w-sm text-center border border-borderColor">
                        <p className="text-3xl mb-3">🗑️</p>
                        <h3 className="font-bold text-textPrimary text-lg mb-2">Xác nhận xoá?</h3>
                        <p className="text-sm text-textSecondary mb-6">Voucher sẽ bị xoá vĩnh viễn và không thể khôi phục.</p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={() => setDeleteConfirmId(null)} className="px-4 py-2 text-textSecondary hover:text-textPrimary hover:bg-tertiary rounded-lg transition-colors">Huỷ</button>
                            <button onClick={() => handleDelete(deleteConfirmId)} className="bg-red-600 hover:bg-red-700 text-textPrimary px-4 py-2 rounded-lg font-medium transition-colors">Xoá</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoucherManagePage;