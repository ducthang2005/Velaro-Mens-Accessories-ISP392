export const ORDER_STATUS_META = {
    pending: {
        label: 'Chờ Xử Lý',
        badgeClass: 'border-borderColor text-textSecondary bg-tertiary',
    },
    paid: {
        label: 'Đã Thanh Toán',
        badgeClass: 'border-blue-300 text-blue-600 bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:bg-blue-900/20',
    },
    confirmed: {
        label: 'Đã Xác Nhận',
        badgeClass: 'border-cyan-300 text-cyan-700 bg-cyan-50 dark:border-cyan-700 dark:text-cyan-400 dark:bg-cyan-900/20',
    },
    processing: {
        label: 'Đang Chuẩn Bị',
        badgeClass: 'border-amber-300 text-amber-700 bg-amber-50 dark:border-amber-900 dark:text-amber-400 dark:bg-amber-950/20',
    },
    shipping: {
        label: 'Đang Giao Hàng',
        badgeClass: 'border-blue-300 text-blue-600 bg-blue-50 dark:border-blue-900 dark:text-blue-400 dark:bg-blue-950/20',
    },
    delivered: {
        label: 'Đã Giao Hàng',
        badgeClass: 'border-green-300 text-green-700 bg-green-50 dark:border-[#1e5235] dark:text-[#4ade80] dark:bg-[#1e5235]/10',
    },
    completed: {
        label: 'Hoàn Thành',
        badgeClass: 'border-green-300 text-green-700 bg-green-50 dark:border-[#1e5235] dark:text-[#4ade80] dark:bg-[#1e5235]/10',
    },
    cancelled: {
        label: 'Đã Hủy',
        badgeClass: 'border-red-300 text-red-600 bg-red-50 dark:border-[#7f1d1d] dark:text-[#f87171] dark:bg-[#7f1d1d]/10',
    },
    failed: {
        label: 'Thất Bại',
        badgeClass: 'border-red-300 text-red-600 bg-red-50 dark:border-[#7f1d1d] dark:text-[#f87171] dark:bg-[#7f1d1d]/10',
    },
    returning: {
        label: 'Đang Hoàn Trả',
        badgeClass: 'border-purple-300 text-purple-600 bg-purple-50 dark:border-purple-700 dark:text-purple-400 dark:bg-purple-900/20',
    },
    returned: {
        label: 'Hoàn Trả Thành Công',
        badgeClass: 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:bg-emerald-900/10',
    },
};

export const ORDER_FILTER_TABS = [
    { key: 'all', label: 'Tất cả', statuses: null },
    { key: 'pending', label: 'Chờ xử lý', statuses: ['pending'] },
    { key: 'paid', label: 'Đã thanh toán', statuses: ['paid'] },
    { key: 'preparing', label: 'Đang chuẩn bị', statuses: ['confirmed', 'processing'] },
    { key: 'shipping', label: 'Đang giao', statuses: ['shipping'] },
    { key: 'completed', label: 'Hoàn thành', statuses: ['delivered', 'completed'] },
    { key: 'cancelled', label: 'Đã hủy', statuses: ['cancelled', 'failed'] },
    { key: 'returned', label: 'Trả hàng / Hoàn tiền', statuses: ['returning', 'returned'] },
];

export const getOrderStatusMeta = (status) => {
    const key = (status || '').toLowerCase();
    return ORDER_STATUS_META[key] || ORDER_STATUS_META.pending;
};

export const matchesOrderFilterTab = (status, tabKey) => {
    if (!tabKey || tabKey === 'all') return true;
    const tab = ORDER_FILTER_TABS.find((t) => t.key === tabKey);
    if (!tab || !tab.statuses) return true;
    return tab.statuses.includes((status || '').toLowerCase());
};
