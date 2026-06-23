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
    maxDiscount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    status: 'active',
};

const VoucherManagePage = () => {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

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
            maxDiscount: v.maxDiscount ?? '',
            startDate: v.startDate ? v.startDate.substring(0, 16) : '',
            endDate: v.endDate ? v.endDate.substring(0, 16) : '',
            usageLimit: v.usageLimit ?? '',
            status: v.status || 'active',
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
            maxDiscount: form.maxDiscount !== '' ? Number(form.maxDiscount) : null,
            startDate: form.startDate || null,
            endDate: form.endDate || null,
            usageLimit: form.usageLimit !== '' ? Number(form.usageLimit) : null,
            status: form.status,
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
        } catch {
            toast.error('Không thể xoá voucher.');
        }
    };

    const inputClass = "w-full bg-transparent border-0 border-b-2 border-[#151b2b]/30 focus:ring-0 focus:border-[#151b2b] px-0 py-2.5 text-sm text-black placeholder-gray-400 transition-colors outline-none";
    const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1";

    const statusBadge = (status) => {
        const map = {
            active: 'bg-green-100 text-green-700',
            inactive: 'bg-gray-100 text-gray-500',
            Expired: 'bg-red-100 text-red-500',
        };
        return (
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${map[status] || 'bg-gray-100 text-gray-400'}`}>
                {status}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-white p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#151b2b] uppercase tracking-widest">Quản lý Voucher</h1>
                    <p className="text-sm text-gray-400 mt-1">{vouchers.length} voucher hiện có</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-[#151b2b] text-white px-5 py-2.5 text-sm font-semibold uppercase tracking-wider rounded-lg hover:bg-[#0f131f] transition-colors"
                >
                    <span className="text-lg leading-none">+</span> Tạo voucher
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-20 text-gray-400">Đang tải...</div>
            ) : vouchers.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                    <p className="text-4xl mb-3">🎟️</p>
                    <p className="font-semibold">Chưa có voucher nào. Tạo voucher đầu tiên!</p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full text-sm">
                        <thead className="bg-[#151b2b] text-white">
                            <tr>
                                {['Mã', 'Tên', 'Loại', 'Giá trị', 'Đơn tối thiểu', 'Hạn dùng', 'Đã dùng / Giới hạn', 'Trạng thái', ''].map(h => (
                                    <th key={h} className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {vouchers.map((v, i) => (
                                <tr key={v.voucherId} className={`border-t border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-yellow-50 transition-colors`}>
                                    <td className="px-4 py-3 font-mono font-bold text-[#151b2b]">{v.voucherCode}</td>
                                    <td className="px-4 py-3 text-gray-700">{v.voucherName}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${v.discountType === 'percentage' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                            {v.discountType === 'percentage' ? '%' : 'Cố định'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-yellow-600">
                                        {v.discountType === 'percentage'
                                            ? `${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                            : `${Number(v.discountValue).toLocaleString('vi-VN')}₫`}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                        {v.minOrderValue ? `${Number(v.minOrderValue).toLocaleString('vi-VN')}₫` : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                                        {v.endDate ? new Date(v.endDate).toLocaleDateString('vi-VN') : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-600">
                                        {v.usedCount} / {v.usageLimit ?? '∞'}
                                    </td>
                                    <td className="px-4 py-3">{statusBadge(v.status)}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(v)} className="px-3 py-1.5 text-xs font-semibold border border-[#151b2b] text-[#151b2b] rounded hover:bg-[#151b2b] hover:text-white transition-colors">Sửa</button>
                                            <button onClick={() => setDeleteConfirmId(v.voucherId)} className="px-3 py-1.5 text-xs font-semibold border border-red-400 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors">Xoá</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                            <h2 className="text-base font-bold text-[#151b2b] uppercase tracking-widest">
                                {editId ? 'Chỉnh sửa Voucher' : 'Tạo Voucher mới'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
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
                                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="px-6 pb-6 flex gap-3 justify-end">
                            <button onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-semibold border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                                Huỷ
                            </button>
                            <button onClick={handleSubmit} className="px-5 py-2.5 text-sm font-semibold bg-[#151b2b] text-white rounded-lg hover:bg-[#0f131f] transition-colors uppercase tracking-wider">
                                {editId ? 'Cập nhật' : 'Tạo voucher'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm text-center">
                        <p className="text-3xl mb-3">🗑️</p>
                        <h3 className="font-bold text-[#151b2b] text-base mb-2">Xác nhận xoá?</h3>
                        <p className="text-sm text-gray-500 mb-6">Voucher sẽ bị xoá vĩnh viễn và không thể khôi phục.</p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={() => setDeleteConfirmId(null)} className="px-5 py-2 text-sm font-semibold border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">Huỷ</button>
                            <button onClick={() => handleDelete(deleteConfirmId)} className="px-5 py-2 text-sm font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">Xoá</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoucherManagePage;