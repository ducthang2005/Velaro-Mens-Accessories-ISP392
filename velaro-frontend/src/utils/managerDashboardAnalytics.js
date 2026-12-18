export const VALID_REVENUE_STATUSES = [
    "paid",
    "confirmed",
    "processing",
    "shipping",
    "delivered",
    "completed",
];

export const PENDING_ORDER_STATUSES = ["pending", "paid"];
export const COMPLETED_ORDER_STATUSES = ["delivered", "completed"];

const LUXURY_BAR_COLORS = [
    "#a77d45",
    "#2d2a26",
    "#7c6548",
    "#9b8d7a",
    "#c2a45a",
    "#b8b0a4",
];

export function parseDateValue(dt) {
    if (!dt) return null;
    if (dt instanceof Date) {
        return Number.isNaN(dt.getTime()) ? null : dt;
    }
    if (Array.isArray(dt)) {
        const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = dt;
        const parsed = new Date(year, month - 1, day, hour, minute, second);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    const parsed = new Date(dt);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatVND(value) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(Number(value) || 0);
}

export function formatCompactVND(value) {
    const num = Number(value) || 0;
    if (num === 0) return "0";
    if (Math.abs(num) >= 1_000_000_000) {
        const b = num / 1_000_000_000;
        return `${Number.isInteger(b) ? b : b.toFixed(1)} tỷ`;
    }
    if (Math.abs(num) >= 1_000_000) {
        const m = num / 1_000_000;
        return `${Number.isInteger(m) ? m : m.toFixed(1)} tr`;
    }
    if (Math.abs(num) >= 1_000) {
        const k = num / 1_000;
        return `${Math.round(k)}k`;
    }
    return `${Math.round(num)}`;
}

function getOrderAmount(order) {
    return Number(order?.totalAmount ?? order?.totalPrice ?? 0) || 0;
}

function getNormalizedStatus(order) {
    return String(order?.orderStatus || "").trim().toLowerCase();
}

function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function getTimeRangeBounds(range = "year", now = new Date()) {
    const refEnd = endOfDay(now);

    if (range === "7d") {
        const currentStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
        const prevEnd = endOfDay(new Date(currentStart.getFullYear(), currentStart.getMonth(), currentStart.getDate() - 1));
        const prevStart = startOfDay(new Date(prevEnd.getFullYear(), prevEnd.getMonth(), prevEnd.getDate() - 6));
        return { currentStart, currentEnd: refEnd, prevStart, prevEnd, comparisonLabel: "so với 7 ngày trước" };
    }

    if (range === "30d") {
        const currentStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
        const prevEnd = endOfDay(new Date(currentStart.getFullYear(), currentStart.getMonth(), currentStart.getDate() - 1));
        const prevStart = startOfDay(new Date(prevEnd.getFullYear(), prevEnd.getMonth(), prevEnd.getDate() - 29));
        return { currentStart, currentEnd: refEnd, prevStart, prevEnd, comparisonLabel: "so với 30 ngày trước" };
    }

    const currentStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const prevStart = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    const prevEnd = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { currentStart, currentEnd: refEnd, prevStart, prevEnd, comparisonLabel: "so với cùng kỳ năm trước" };
}

export function filterOrdersByRange(orders = [], range = "year", now = new Date()) {
    const { currentStart, currentEnd, prevStart, prevEnd, comparisonLabel } = getTimeRangeBounds(range, now);
    const currentOrders = [];
    const prevOrders = [];

    for (const order of Array.isArray(orders) ? orders : []) {
        const created = parseDateValue(order?.createdAt);
        if (!created) continue;
        if (created >= currentStart && created <= currentEnd) {
            currentOrders.push(order);
        } else if (created >= prevStart && created <= prevEnd) {
            prevOrders.push(order);
        }
    }

    return { currentOrders, prevOrders, comparisonLabel };
}

export function computePercentDelta(current, previous) {
    const curr = Number(current) || 0;
    const prev = Number(previous) || 0;
    if (prev === 0) {
        if (curr === 0) return { value: 0, text: "0%", direction: "flat" };
        return { value: 100, text: "+100.0%", direction: "up" };
    }
    const pct = ((curr - prev) / Math.abs(prev)) * 100;
    const rounded = Number(pct.toFixed(1));
    if (rounded > 0) return { value: rounded, text: `+${rounded.toFixed(1)}%`, direction: "up" };
    if (rounded < 0) return { value: rounded, text: `${rounded.toFixed(1)}%`, direction: "down" };
    return { value: 0, text: "0%", direction: "flat" };
}

export function computeDashboardMetrics({
    orders = [],
    users = [],
    returns = [],
    inventories = [],
    range = "year",
    now = new Date(),
} = {}) {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeUsers = Array.isArray(users) ? users : [];
    const safeReturns = Array.isArray(returns) ? returns : [];
    const safeInventories = Array.isArray(inventories) ? inventories : [];

    const { currentOrders, prevOrders, comparisonLabel } = filterOrdersByRange(safeOrders, range, now);
    const { currentStart, currentEnd } = getTimeRangeBounds(range, now);

    const summarize = (list) => {
        let revenue = 0;
        let validCount = 0;
        let completedCount = 0;
        let pendingCount = 0;

        for (const order of list) {
            const status = getNormalizedStatus(order);
            if (VALID_REVENUE_STATUSES.includes(status)) {
                validCount += 1;
                revenue += getOrderAmount(order);
            }
            if (COMPLETED_ORDER_STATUSES.includes(status)) {
                completedCount += 1;
            }
            if (PENDING_ORDER_STATUSES.includes(status)) {
                pendingCount += 1;
            }
        }

        const aov = validCount > 0 ? Math.round(revenue / validCount) : 0;
        return { revenue, validCount, completedCount, pendingCount, aov };
    };

    const currentSummary = summarize(currentOrders);
    const prevSummary = summarize(prevOrders);

    // Month-over-month delta when viewing full year to align with live monthly comparison,
    // or period-over-period delta for 7d/30d.
    let revenueDelta = computePercentDelta(currentSummary.revenue, prevSummary.revenue);
    let effectiveComparisonLabel = comparisonLabel;

    if (range === "year") {
        const currMonth = now.getMonth();
        const prevMonth = currMonth === 0 ? 11 : currMonth - 1;
        const prevMonthYear = currMonth === 0 ? now.getFullYear() - 1 : now.getFullYear();

        let currMonthRev = 0;
        let prevMonthRev = 0;
        for (const order of safeOrders) {
            const status = getNormalizedStatus(order);
            if (!VALID_REVENUE_STATUSES.includes(status)) continue;
            const created = parseDateValue(order?.createdAt);
            if (!created) continue;
            if (created.getFullYear() === now.getFullYear() && created.getMonth() === currMonth) {
                currMonthRev += getOrderAmount(order);
            } else if (created.getFullYear() === prevMonthYear && created.getMonth() === prevMonth) {
                prevMonthRev += getOrderAmount(order);
            }
        }
        revenueDelta = computePercentDelta(currMonthRev, prevMonthRev);
        effectiveComparisonLabel = "so với tháng trước";
    }

    const ordersDelta = computePercentDelta(currentSummary.validCount, prevSummary.validCount);
    const aovDelta = computePercentDelta(currentSummary.aov, prevSummary.aov);

    let newUsersCount = 0;
    let hasUserCreatedAt = false;
    for (const u of safeUsers) {
        const created = parseDateValue(u?.createdAt);
        if (created) {
            hasUserCreatedAt = true;
            if (created >= currentStart && created <= currentEnd) {
                newUsersCount += 1;
            }
        }
    }

    // Global actionable queue badges (never filtered by 7d/30d so manager never misses backlog)
    const pendingOrdersBacklog = safeOrders.filter((o) =>
        PENDING_ORDER_STATUSES.includes(getNormalizedStatus(o))
    ).length;

    const pendingReturnsCount = safeReturns.filter((r) =>
        ["pending", "approved", "received"].includes(String(r?.returnStatus || "").toLowerCase())
    ).length;

    const lowStockCount = safeInventories.filter(
        (inv) => Number(inv?.quantity ?? 0) <= 5
    ).length;

    const series = buildChartSeries(safeOrders, range, now);
    const sparkline = series.slice(-8).map((point) => point.revenue);

    return {
        totalRevenue: currentSummary.revenue,
        revenueDelta,
        revenueComparisonLabel: effectiveComparisonLabel,
        validOrders: currentSummary.validCount,
        completedOrders: currentSummary.completedCount,
        pendingOrdersInRange: currentSummary.pendingCount,
        ordersDelta,
        ordersComparisonLabel: comparisonLabel,
        aov: currentSummary.aov,
        aovDelta,
        totalUsers: safeUsers.length,
        newUsersCount: hasUserCreatedAt ? newUsersCount : null,
        pendingOrdersBacklog,
        pendingReturnsCount,
        lowStockCount,
        sparkline,
    };
}

export function buildChartSeries(orders = [], range = "year", now = new Date()) {
    const safeOrders = Array.isArray(orders) ? orders : [];

    if (range === "7d" || range === "30d") {
        const days = range === "7d" ? 7 : 30;
        const buckets = [];
        const bucketMap = new Map();

        for (let i = days - 1; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
            const prevD = new Date(d.getFullYear(), d.getMonth(), d.getDate() - days);
            const prevKey = `${prevD.getFullYear()}-${String(prevD.getMonth() + 1).padStart(2, "0")}-${String(prevD.getDate()).padStart(2, "0")}`;

            const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
            const entry = {
                key,
                prevKey,
                name: label,
                label: `Ngày ${label}/${d.getFullYear()}`,
                revenue: 0,
                previous: 0,
                ordersCount: 0,
            };
            buckets.push(entry);
            bucketMap.set(key, entry);
        }

        const prevLookup = new Map(buckets.map((b) => [b.prevKey, b]));

        for (const order of safeOrders) {
            const status = getNormalizedStatus(order);
            if (!VALID_REVENUE_STATUSES.includes(status)) continue;
            const created = parseDateValue(order?.createdAt);
            if (!created) continue;
            const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}-${String(created.getDate()).padStart(2, "0")}`;
            const amount = getOrderAmount(order);

            const target = bucketMap.get(key);
            if (target) {
                target.revenue += amount;
                target.ordersCount += 1;
            }
            const prevTarget = prevLookup.get(key);
            if (prevTarget) {
                prevTarget.previous += amount;
            }
        }

        return buckets;
    }

    const currentYear = now.getFullYear();
    const monthly = Array.from({ length: 12 }, (_, idx) => ({
        name: `T${idx + 1}`,
        label: `Tháng ${idx + 1}/${currentYear}`,
        revenue: 0,
        previous: 0,
        ordersCount: 0,
    }));

    for (const order of safeOrders) {
        const status = getNormalizedStatus(order);
        if (!VALID_REVENUE_STATUSES.includes(status)) continue;
        const created = parseDateValue(order?.createdAt);
        if (!created) continue;

        const year = created.getFullYear();
        const monthIdx = created.getMonth();
        const amount = getOrderAmount(order);

        if (year === currentYear) {
            monthly[monthIdx].revenue += amount;
            monthly[monthIdx].ordersCount += 1;
        } else if (year === currentYear - 1) {
            monthly[monthIdx].previous += amount;
        }
    }

    return monthly;
}

export function buildTopCategories(products = [], maxVisible = 5) {
    const safeProducts = Array.isArray(products) ? products : [];
    const totalProducts = safeProducts.length;
    if (totalProducts === 0) {
        return { items: [], totalCategories: 0, totalProducts: 0 };
    }

    const counts = new Map();
    for (const product of safeProducts) {
        const name = (product?.categoryName || "Khác").trim() || "Khác";
        counts.set(name, (counts.get(name) || 0) + 1);
    }

    const sorted = Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"));

    const topEntries = sorted.slice(0, maxVisible);
    const restEntries = sorted.slice(maxVisible);

    const items = topEntries.map((entry, idx) => ({
        name: entry.name,
        count: entry.count,
        percent: Math.round((entry.count / totalProducts) * 100),
        color: LUXURY_BAR_COLORS[idx % LUXURY_BAR_COLORS.length],
        isOtherGroup: false,
    }));

    if (restEntries.length > 0) {
        const otherCount = restEntries.reduce((sum, item) => sum + item.count, 0);
        items.push({
            name: `Danh mục khác (${restEntries.length})`,
            count: otherCount,
            percent: Math.max(1, Math.round((otherCount / totalProducts) * 100)),
            color: LUXURY_BAR_COLORS[5],
            isOtherGroup: true,
        });
    }

    return {
        items,
        totalCategories: sorted.length,
        totalProducts,
    };
}

export function getRecentOrders(orders = [], limit = 5) {
    return [...(Array.isArray(orders) ? orders : [])]
        .sort((a, b) => {
            const da = parseDateValue(a?.createdAt)?.getTime() || 0;
            const db = parseDateValue(b?.createdAt)?.getTime() || 0;
            return db - da;
        })
        .slice(0, limit);
}

export function getLowStockItems(inventories = [], threshold = 5, limit = 5) {
    return [...(Array.isArray(inventories) ? inventories : [])]
        .filter((inv) => Number(inv?.quantity ?? 0) <= threshold)
        .sort((a, b) => Number(a?.quantity ?? 0) - Number(b?.quantity ?? 0))
        .slice(0, limit);
}

export function getSpotlightProducts(products = [], limit = 5) {
    return [...(Array.isArray(products) ? products : [])]
        .sort((a, b) => Number(b?.productId ?? 0) - Number(a?.productId ?? 0))
        .slice(0, limit);
}
