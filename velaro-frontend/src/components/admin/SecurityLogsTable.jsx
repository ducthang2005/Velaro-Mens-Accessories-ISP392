import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import ManagerPagination from "../manager/ManagerPagination";
import {
    formatLogTimestamp,
    getSecurityActionMeta,
} from "../../utils/adminDashboardHelpers";

export default function SecurityLogsTable({ logs = [], filterKey = "" }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
    const itemsPerPage = 10;

    if (filterKey !== prevFilterKey) {
        setPrevFilterKey(filterKey);
        setCurrentPage(1);
    }

    const totalPages = Math.max(1, Math.ceil(logs.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * itemsPerPage;
    const currentLogs = logs.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden dark:bg-[#1a1a1a]">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[780px] text-sm">
                    <thead className="bg-primary/80 text-[11px] font-bold uppercase tracking-wider text-textMuted border-b border-borderColor dark:bg-[#141414]">
                        <tr>
                            <th className="px-4 py-3 text-left w-[170px]">Thời gian</th>
                            <th className="px-4 py-3 text-left w-[150px]">Hành động</th>
                            <th className="px-4 py-3 text-left w-[220px]">Tài khoản</th>
                            <th className="px-4 py-3 text-left w-[135px]">Địa chỉ IP</th>
                            <th className="px-4 py-3 text-left">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-borderColor">
                        {currentLogs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-14 text-center text-textMuted">
                                    <ShieldCheck size={26} className="mx-auto mb-2 opacity-40" />
                                    <p className="text-sm font-semibold text-textSecondary">
                                        Chưa có bản ghi nhật ký phù hợp
                                    </p>
                                    <p className="mt-1 text-xs">
                                        Thử thay đổi bộ lọc hành động hoặc từ khóa tìm kiếm
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            currentLogs.map((log, idx) => {
                                const meta = getSecurityActionMeta(log.action);
                                return (
                                    <tr
                                        key={log.logId ?? `${log.timestamp}-${idx}`}
                                        className="transition-colors hover:bg-primary/70 dark:hover:bg-[#222222]"
                                    >
                                        <td className="px-4 py-3 text-xs text-textSecondary whitespace-nowrap tabular-nums">
                                            {formatLogTimestamp(log.timestamp)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                            >
                                                {meta.label}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-textPrimary max-w-[220px] truncate">
                                            {log.email || "SYSTEM"}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-textMuted whitespace-nowrap">
                                            {log.ipAddress || "—"}
                                        </td>
                                        <td
                                            className="px-4 py-3 text-xs text-textSecondary leading-relaxed"
                                            title={log.details || ""}
                                        >
                                            <p className="line-clamp-2">{log.details || "—"}</p>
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
                {currentLogs.length === 0 ? (
                    <div className="px-4 py-12 text-center text-textMuted">
                        <ShieldCheck size={24} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm font-semibold text-textSecondary">
                            Chưa có bản ghi nhật ký phù hợp
                        </p>
                    </div>
                ) : (
                    currentLogs.map((log, idx) => {
                        const meta = getSecurityActionMeta(log.action);
                        return (
                            <div
                                key={log.logId ?? `${log.timestamp}-${idx}`}
                                className="p-3.5 space-y-2"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`inline-flex whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                    >
                                        {meta.label}
                                    </span>
                                    <span className="text-[11px] text-textMuted tabular-nums">
                                        {formatLogTimestamp(log.timestamp)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-textPrimary truncate">
                                        {log.email || "SYSTEM"}
                                    </span>
                                    {log.ipAddress && (
                                        <span className="shrink-0 rounded-md border border-borderColor bg-primary px-1.5 py-0.5 font-mono text-[10px] text-textMuted dark:bg-[#141414]">
                                            {log.ipAddress}
                                        </span>
                                    )}
                                </div>

                                <p className="text-xs text-textSecondary leading-relaxed break-words">
                                    {log.details || "—"}
                                </p>
                            </div>
                        );
                    })
                )}
            </div>

            {logs.length > 0 && (
                <div className="border-t border-borderColor bg-primary/40 px-4 pb-4 pt-1 dark:bg-[#141414]/60">
                    <ManagerPagination
                        currentPage={safePage}
                        totalItems={logs.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        itemLabel="bản ghi"
                    />
                </div>
            )}
        </div>
    );
}
