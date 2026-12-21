import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import voucherService from '../../services/voucherService';
import VoucherFormModal from '../../components/manager/VoucherFormModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { TablePageSkeleton } from '../../components/common/VelaroLoader';
import ManagerPagination from '../../components/manager/ManagerPagination';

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
    const [submitting, setSubmitting] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [extendTarget, setExtendTarget] = useState(null); // { mode: 'single', voucher } | { mode: 'bulk' }
    const [extendMode, setExtendMode] = useState('preset'); // 'preset' | 'custom'
    const [extendDays, setExtendDays] = useState(90);
    const [customEndDate, setCustomEndDate] = useState('');
    const [extending, setExtending] = useState(false);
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
        setSubmitting(true);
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
        } finally {
            setSubmitting(false);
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

    const isVoucherExpired = (v) => {
        if (!v || String(v.status || '').toLowerCase() === 'inactive') return false;
        if (String(v.status || '').toLowerCase() === 'expired') return true;
        return Boolean(v.endDate && new Date(v.endDate) < new Date());
    };

    const expiredVouchers = vouchers.filter(isVoucherExpired);

    const openExtendModal = (voucher = null) => {
        setExtendMode('preset');
        setExtendDays(90);
        const defaultDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
        setCustomEndDate(defaultDate.toISOString().slice(0, 16));
        setExtendTarget(voucher ? { mode: 'single', voucher } : { mode: 'bulk' });
    };

    const handleConfirmExtend = async () => {
        if (!extendTarget || extending) return;
        const payload =
            extendMode === 'custom'
                ? { newEndDate: customEndDate ? `${customEndDate}:00` : null }
                : { extendDays: Number(extendDays) };

        if (extendMode === 'custom' && (!customEndDate || new Date(customEndDate) <= new Date())) {
            toast.error('Vui lòng chọn ngày kết thúc mới ở trong tương lai.');
            return;
        }

        setExtending(true);
        try {
            if (extendTarget.mode === 'bulk') {
                const res = await voucherService.extendAllExpired(payload);
                const count = res?.extendedCount ?? 0;
                toast.success(`Đã gia hạn ${count} voucher hết hạn!`);
            } else {
                await voucherService.extendVoucher(extendTarget.voucher.voucherId, payload);
                toast.success(`Đã gia hạn voucher ${extendTarget.voucher.voucherCode}!`);
            }
            setExtendTarget(null);
            fetchVouchers();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Không thể gia hạn voucher.');
        } finally {
            setExtending(false);
        }
    };

    const rowHeightClass = "h-[44px] min-h-[44px]";

    const statusBadge = (status) => {
        const map = {
            active: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30',
            inactive: 'bg-tertiary text-textSecondary border border-borderColor',
            Expired: 'bg-red-500/15 text-red-700 dark:text-red-400 border border-red-600/30 dark:border-red-500/30',
        };
        const textMap = {
            active: 'Hoạt động',
            inactive: 'Ngưng dùng',
            Expired: 'Hết hạn',
        };
        return (
            <span className={`px-2 py-1 rounded text-xs font-semibold border whitespace-nowrap ${map[status] || 'bg-tertiary text-textSecondary border-borderColor'}`}>
                {textMap[status] || status}
            </span>
        );
    };

    const scopeBadge = (scope) => {
        const isTargeted = scope === 'targeted';
        return (
            <span className={`px-2 py-1 rounded text-xs font-semibold border whitespace-nowrap ${isTargeted ? 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-600/30 dark:border-orange-500/30' : 'bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30'}`}>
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

    if (loading && vouchers.length === 0) {
        return <TablePageSkeleton title="Quản lý Voucher" />;
    }

    const currentVouchers = filteredVouchers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">

                <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý voucher</h1>
                    <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
                        Tổng số: <span className="text-textPrimary font-semibold">{filteredVouchers.length}</span> voucher
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {expiredVouchers.length > 0 && (
                        <button
                            type="button"
                            onClick={() => openExtendModal(null)}
                            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 shadow-xs transition-colors hover:bg-amber-500/20 cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Gia hạn mã hết hạn ({expiredVouchers.length})</span>
                        </button>
                    )}

                    <button
                        onClick={openCreate}
                        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                    >
                        <svg
                            className="w-4 h-4"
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
            </div>

            <div className="mb-4">
                <div className="relative w-full sm:max-w-sm">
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
                        className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {/* Table / Cards */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentGold"></div>
                </div>
            ) : vouchers.length === 0 ? (
                <div className="text-center py-20 text-textSecondary">
                    <p className="text-4xl mb-3">🎟️</p>
                    <p className="font-medium">Chưa có voucher nào. Tạo voucher đầu tiên!</p>
                </div>
            ) : (
                <>
                    {/* Mobile Card View (< md) */}
                    <div className="md:hidden space-y-3">
                        {currentVouchers.length === 0 ? (
                            <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
                                Không tìm thấy voucher phù hợp
                            </div>
                        ) : (
                            currentVouchers.map((v) => {
                                const discountDisplay = v.discountType === 'percentage'
                                    ? `${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                    : `${Number(v.discountValue).toLocaleString('vi-VN')}₫`;
                                return (
                                    <div
                                        key={v.voucherId}
                                        className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <span className="font-mono text-sm font-bold text-textPrimary">{v.voucherCode}</span>
                                                <p className="text-xs font-medium text-textSecondary truncate">{v.voucherName}</p>
                                            </div>
                                            <div className="flex flex-wrap justify-end gap-1 shrink-0">
                                                {statusBadge(v.status)}
                                                {scopeBadge(v.scope)}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 border-t border-borderColor/60 pt-2 text-xs">
                                            <div>
                                                <p className="text-[11px] text-textMuted">Giá trị giảm</p>
                                                <p className="font-bold text-amber-700 dark:text-yellow-400 tabular-nums">{discountDisplay}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[11px] text-textMuted">Đơn tối thiểu</p>
                                                <p className="font-medium text-textPrimary tabular-nums">
                                                    {v.minOrderValue ? `${Number(v.minOrderValue).toLocaleString('vi-VN')}₫` : '—'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-textMuted">Hạn dùng</p>
                                                <p className="text-textSecondary tabular-nums">
                                                    {v.endDate ? new Date(v.endDate).toLocaleDateString('vi-VN') : '—'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[11px] text-textMuted">Đã dùng</p>
                                                <p className="text-textSecondary tabular-nums">{v.usedCount} / {v.usageLimit ?? '∞'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-2 border-t border-borderColor/60 pt-2">
                                            {isVoucherExpired(v) && (
                                                <button
                                                    type="button"
                                                    onClick={() => openExtendModal(v)}
                                                    className="inline-flex h-8 items-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer"
                                                >
                                                    Gia hạn
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => openEdit(v)}
                                                className="inline-flex h-8 items-center rounded-lg border border-blue-600/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer"
                                            >
                                                Sửa
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeleteConfirmId(v.voucherId)}
                                                className="inline-flex h-8 items-center rounded-lg border border-red-600/25 bg-red-500/10 px-3 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Desktop & Tablet Table (>= md) */}
                    <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                        <table className="w-full min-w-[980px] text-sm text-textSecondary">
                            <thead className="bg-secondary text-textSecondary border-b border-borderColor">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Mã</th>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Tên</th>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Loại</th>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Giá trị</th>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Tối thiểu</th>
                                    <th className="px-4 py-3 text-left font-semibold tracking-wider whitespace-nowrap">Hạn dùng</th>
                                    <th className="px-4 py-3 text-center font-semibold tracking-wider whitespace-nowrap">Đã dùng</th>
                                    <th className="px-4 py-3 text-center font-semibold tracking-wider whitespace-nowrap">Trạng thái</th>
                                    <th className="px-4 py-3 text-center font-semibold tracking-wider whitespace-nowrap">Phạm vi</th>
                                    <th className="w-20 px-4 py-3 text-right font-semibold tracking-wider whitespace-nowrap"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentVouchers.map((v) => (
                                    <tr key={v.voucherId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                                        <td className={`px-4 py-2 align-middle font-mono font-bold text-textPrimary whitespace-nowrap ${rowHeightClass}`}>{v.voucherCode}</td>
                                        <td className={`px-4 py-2 align-middle font-medium text-textSecondary max-w-[180px] truncate ${rowHeightClass}`} title={v.voucherName}>{v.voucherName}</td>
                                        <td className={`px-4 py-2 align-middle whitespace-nowrap ${rowHeightClass}`}>
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold border whitespace-nowrap ${v.discountType === 'percentage' ? 'bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-600/30 dark:border-blue-500/30' : 'bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-600/30 dark:border-purple-500/30'}`}>
                                                {v.discountType === 'percentage' ? '%' : 'Cố định'}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-2 align-middle font-semibold text-amber-700 dark:text-yellow-400 whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {v.discountType === 'percentage'
                                                ? `${v.discountValue}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}₫)` : ''}`
                                                : `${Number(v.discountValue).toLocaleString('vi-VN')}₫`}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-textSecondary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {v.minOrderValue ? `${Number(v.minOrderValue).toLocaleString('vi-VN')}₫` : '—'}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-textSecondary text-xs whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {v.endDate ? new Date(v.endDate).toLocaleDateString('vi-VN') : '—'}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-center text-textSecondary whitespace-nowrap tabular-nums ${rowHeightClass}`}>
                                            {v.usedCount} / {v.usageLimit ?? '∞'}
                                        </td>
                                        <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>{statusBadge(v.status)}</td>
                                        <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>{scopeBadge(v.scope)}</td>
                                        <td className={`px-4 py-2 align-middle text-right whitespace-nowrap ${rowHeightClass}`}>
                                            <div className="flex gap-2 justify-end items-center min-h-[24px]">
                                                {isVoucherExpired(v) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openExtendModal(v)}
                                                        className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 rounded transition-colors cursor-pointer"
                                                        title="Gia hạn voucher"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </button>
                                                )}
                                                <button onClick={() => openEdit(v)} className="p-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded transition-colors cursor-pointer" title="Sửa">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                                </button>
                                                <button onClick={() => setDeleteConfirmId(v.voucherId)} className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer" title="Xóa">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <ManagerPagination
                        currentPage={currentPage}
                        totalItems={filteredVouchers.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        itemLabel="voucher"
                    />
                </>
            )}

            {/* Create/Edit Modal */}
            <VoucherFormModal
                isOpen={showModal}
                editId={editId}
                form={form}
                setForm={setForm}
                errors={errors}
                submitting={submitting}
                onClose={() => setShowModal(false)}
                onSubmit={handleSubmit}
            />

            {/* Delete Confirm Modal */}
            <ConfirmModal
                isOpen={Boolean(deleteConfirmId)}
                title="Xác nhận xoá voucher?"
                message="Voucher sẽ bị xoá vĩnh viễn và không thể khôi phục."
                confirmText="Xoá voucher"
                cancelText="Huỷ"
                onConfirm={() => handleDelete(deleteConfirmId)}
                onCancel={() => setDeleteConfirmId(null)}
            />

            {/* Quick Extend Modal */}
            {extendTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !extending) setExtendTarget(null);
                    }}
                >
                    <div className="w-full max-w-md rounded-2xl border border-borderColor bg-secondary p-6 shadow-2xl">
                        <h3 className="text-lg font-bold text-textPrimary">
                            {extendTarget.mode === 'bulk'
                                ? `Gia hạn ${expiredVouchers.length} voucher hết hạn`
                                : `Gia hạn voucher ${extendTarget.voucher.voucherCode}`}
                        </h3>
                        <p className="mt-1 text-xs text-textSecondary">
                            Chọn thời hạn mới để kích hoạt lại trạng thái Hoạt động cho voucher.
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-borderColor bg-primary p-1">
                            {[
                                { id: 'preset', label: 'Gia hạn nhanh' },
                                { id: 'custom', label: 'Chọn ngày cụ thể' },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setExtendMode(tab.id)}
                                    className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                                        extendMode === tab.id
                                            ? 'bg-accentGold/15 text-accentGold border border-accentGold/30'
                                            : 'text-textSecondary hover:text-textPrimary border border-transparent'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {extendMode === 'preset' ? (
                            <div className="mt-4 grid grid-cols-3 gap-2">
                                {[
                                    { days: 30, label: '+30 ngày' },
                                    { days: 90, label: '+90 ngày' },
                                    { days: 365, label: '+1 năm' },
                                ].map((opt) => (
                                    <button
                                        key={opt.days}
                                        type="button"
                                        onClick={() => setExtendDays(opt.days)}
                                        className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                                            extendDays === opt.days
                                                ? 'border-accentGold bg-accentGold text-black'
                                                : 'border-borderColor bg-primary text-textPrimary hover:border-accentGold/60'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-4">
                                <label className="mb-1.5 block text-xs font-semibold text-textSecondary">
                                    Ngày kết thúc mới
                                </label>
                                <input
                                    type="datetime-local"
                                    value={customEndDate}
                                    onChange={(e) => setCustomEndDate(e.target.value)}
                                    className="w-full rounded-xl border border-borderColor bg-primary px-3 py-2 text-sm text-textPrimary focus:border-accentGold focus:outline-none"
                                />
                            </div>
                        )}

                        <div className="mt-6 flex justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={extending}
                                onClick={() => setExtendTarget(null)}
                                className="rounded-xl border border-borderColor bg-tertiary px-4 py-2 text-xs font-semibold text-textPrimary hover:bg-borderColor transition cursor-pointer disabled:opacity-50"
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                disabled={extending}
                                onClick={handleConfirmExtend}
                                className="rounded-xl bg-textPrimary px-4 py-2 text-xs font-semibold text-primary hover:opacity-90 transition cursor-pointer disabled:opacity-50"
                            >
                                {extending ? 'Đang gia hạn...' : 'Xác nhận gia hạn'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoucherManagePage;