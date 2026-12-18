import { useState } from "react";
import { KeyRound, Loader2, Pencil, Trash2, Users } from "lucide-react";
import ManagerPagination from "../manager/ManagerPagination";
import { getAdminRoleMeta, getInitials } from "../../utils/adminDashboardHelpers";

export default function InternalAccountsTable({
    accounts = [],
    mode = "internal", // "internal" | "customers"
    filterKey = "",
    togglingId = null,
    onToggleStatus,
    onEdit,
    onResetPassword,
    onRequestDelete,
}) {
    const [currentPage, setCurrentPage] = useState(1);
    const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
    const itemsPerPage = 9;

    if (filterKey !== prevFilterKey) {
        setPrevFilterKey(filterKey);
        setCurrentPage(1);
    }

    const totalPages = Math.max(1, Math.ceil(accounts.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * itemsPerPage;
    const currentAccounts = accounts.slice(startIndex, startIndex + itemsPerPage);
    const isCustomerTab = mode === "customers";

    return (
        <div className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[740px] text-sm">
                    <thead className="bg-primary/80 text-[11px] font-bold uppercase tracking-wider text-textMuted border-b border-borderColor dark:bg-[#141414]">
                        <tr>
                            <th className="px-4 py-3 text-left">Tài khoản</th>
                            <th className="px-4 py-3 text-left">Email</th>
                            <th className="px-4 py-3 text-left">
                                {isCustomerTab ? "Số điện thoại" : "Vai trò"}
                            </th>
                            <th className="px-4 py-3 text-center">Trạng thái</th>
                            <th className="px-4 py-3 text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-borderColor">
                        {currentAccounts.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-14 text-center text-textMuted">
                                    <Users size={26} className="mx-auto mb-2 opacity-40" />
                                    <p className="text-sm font-semibold text-textSecondary">
                                        Không tìm thấy tài khoản phù hợp
                                    </p>
                                    <p className="mt-1 text-xs">
                                        Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            currentAccounts.map((acc) => {
                                const roleMeta = getAdminRoleMeta(acc.role);
                                const isActive = String(acc.status || "").toLowerCase() === "active";
                                const isToggling = togglingId === acc.id;

                                return (
                                    <tr
                                        key={acc.id}
                                        className="transition-colors hover:bg-primary/70 dark:hover:bg-[#222222]"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accentGold/15 text-[11px] font-bold text-accentGold">
                                                    {getInitials(acc.name, isCustomerTab ? "KH" : "NV")}
                                                </span>
                                                <span className="font-semibold text-textPrimary truncate max-w-[210px]">
                                                    {acc.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-textSecondary truncate max-w-[240px]">
                                            {acc.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            {isCustomerTab ? (
                                                <span className="text-xs text-textSecondary tabular-nums">
                                                    {acc.phone || "—"}
                                                </span>
                                            ) : (
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-bold ${roleMeta.badgeClass}`}
                                                >
                                                    {roleMeta.shortLabel}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="inline-flex items-center justify-center gap-2">
                                                <label
                                                    className={`relative inline-flex items-center ${
                                                        isToggling ? "cursor-wait opacity-60" : "cursor-pointer"
                                                    }`}
                                                    title={
                                                        isActive
                                                            ? "Đang hoạt động — bấm để tạm khóa"
                                                            : "Đã khóa — bấm để kích hoạt"
                                                    }
                                                >
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only peer"
                                                        checked={isActive}
                                                        disabled={isToggling}
                                                        onChange={() => onToggleStatus(acc.id)}
                                                    />
                                                    <div className="w-10 h-5.5 bg-zinc-300 dark:bg-zinc-700 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-all peer-checked:bg-accentGold peer-checked:after:translate-x-[18px]" />
                                                </label>
                                                {isToggling && (
                                                    <Loader2 size={13} className="animate-spin text-accentGold" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => onResetPassword(acc)}
                                                    title="Đặt lại mật khẩu tạm thời"
                                                    aria-label={`Đặt lại mật khẩu ${acc.name}`}
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-borderColor bg-primary text-textSecondary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#141414]"
                                                >
                                                    <KeyRound size={14} />
                                                </button>

                                                {!isCustomerTab && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => onEdit(acc)}
                                                            title="Chỉnh sửa tài khoản"
                                                            aria-label={`Sửa ${acc.name}`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-borderColor bg-primary text-textSecondary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#141414]"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onRequestDelete(acc)}
                                                            title="Xóa tài khoản"
                                                            aria-label={`Xóa ${acc.name}`}
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 transition-colors hover:bg-rose-500/20 cursor-pointer dark:text-rose-400"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-borderColor">
                {currentAccounts.length === 0 ? (
                    <div className="px-4 py-12 text-center text-textMuted">
                        <Users size={24} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm font-semibold text-textSecondary">
                            Không tìm thấy tài khoản phù hợp
                        </p>
                    </div>
                ) : (
                    currentAccounts.map((acc) => {
                        const roleMeta = getAdminRoleMeta(acc.role);
                        const isActive = String(acc.status || "").toLowerCase() === "active";
                        const isToggling = togglingId === acc.id;

                        return (
                            <div key={acc.id} className="p-3.5 space-y-3">
                                <div className="flex items-start justify-between gap-2.5">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accentGold/15 text-xs font-bold text-accentGold">
                                            {getInitials(acc.name, isCustomerTab ? "KH" : "NV")}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-textPrimary truncate">
                                                {acc.name}
                                            </p>
                                            <p className="text-xs text-textMuted truncate">
                                                {acc.email}
                                                {isCustomerTab && acc.phone ? ` · ${acc.phone}` : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-bold ${roleMeta.badgeClass}`}
                                    >
                                        {roleMeta.shortLabel}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                                    <label
                                        className={`inline-flex items-center gap-2 ${
                                            isToggling ? "opacity-60" : "cursor-pointer"
                                        }`}
                                    >
                                        <span className="relative inline-flex items-center">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={isActive}
                                                disabled={isToggling}
                                                onChange={() => onToggleStatus(acc.id)}
                                            />
                                            <span className="w-10 h-5.5 bg-zinc-300 dark:bg-zinc-700 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-xs after:transition-all peer-checked:bg-accentGold peer-checked:after:translate-x-[18px]" />
                                        </span>
                                        <span className="text-xs font-medium text-textSecondary">
                                            {isActive ? "Hoạt động" : "Tạm khóa"}
                                        </span>
                                        {isToggling && (
                                            <Loader2 size={13} className="animate-spin text-accentGold" />
                                        )}
                                    </label>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onResetPassword(acc)}
                                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-borderColor bg-primary px-2.5 py-1.5 text-xs font-semibold text-textPrimary dark:bg-[#141414]"
                                        >
                                            <KeyRound size={13} />
                                            <span>Đổi MK</span>
                                        </button>

                                        {!isCustomerTab && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => onEdit(acc)}
                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-borderColor bg-primary px-2.5 py-1.5 text-xs font-semibold text-textPrimary dark:bg-[#141414]"
                                                >
                                                    <Pencil size={13} />
                                                    <span>Sửa</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onRequestDelete(acc)}
                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                                                >
                                                    <Trash2 size={13} />
                                                    <span>Xóa</span>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {accounts.length > 0 && (
                <div className="border-t border-borderColor bg-primary/40 px-4 pb-4 pt-1 dark:bg-[#141414]/60">
                    <ManagerPagination
                        currentPage={safePage}
                        totalItems={accounts.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        itemLabel="tài khoản"
                    />
                </div>
            )}
        </div>
    );
}
