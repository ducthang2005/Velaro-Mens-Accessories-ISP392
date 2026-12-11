import { useMemo, useState } from "react";
import {
    ReceiptText,
    CreditCard,
    CheckCircle2,
    Truck,
    PackageCheck,
    Star,
    XCircle,
    RotateCcw,
    ChevronDown,
    ChevronUp,
    Clock,
} from "lucide-react";
import { getOrderStatusMeta } from "../../constants/orderStatus";

const ACTOR_LABELS = {
    CUSTOMER: "Khách hàng",
    STAFF: "Nhân viên cửa hàng",
    MANAGER: "Quản lý",
    PAYMENT_GATEWAY: "Cổng thanh toán",
    CARRIER: "Đơn vị vận chuyển",
    SYSTEM: "Hệ thống",
};

const formatTimestamp = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = date.getFullYear();
    return `${hh}:${min} ${dd}-${mm}-${yyyy}`;
};

const buildStepsForOrder = (order, byStatus) => {
    const status = (order?.orderStatus || "pending").toLowerCase();
    const ts = (key) => byStatus.get(key)?.createdAt || null;
    const isCod = (order?.paymentMethod || "").toUpperCase() === "COD";
    const totalFormatted = `${(order?.totalAmount || 0).toLocaleString("vi-VN")}\u00A0₫`;

    const placedStep = {
        key: "placed",
        label: "Đơn Hàng Đã Đặt",
        time: ts("pending") || order?.createdAt,
        icon: ReceiptText,
        state: "done",
    };

    const hasPaid = Boolean(ts("paid"));
    const confirmedTs = ts("confirmed") || ts("processing");
    const passedPreparation = ["paid", "confirmed", "processing", "shipping", "delivered", "completed", "returning", "returned"].includes(status);

    const paymentOrConfirmStep = {
        key: "confirm",
        label: hasPaid
            ? "Đã Thanh Toán"
            : confirmedTs
                ? "Đã Xác Nhận Đơn"
                : isCod
                    ? "Chờ Xác Nhận (COD)"
                    : "Chờ Thanh Toán",
        subLabel: hasPaid ? `(${totalFormatted})` : null,
        time: ts("paid") || confirmedTs || null,
        icon: hasPaid ? CreditCard : CheckCircle2,
        state: passedPreparation ? "done" : status === "pending" ? "current" : "pending",
    };

    const shippingTs = ts("shipping");
    const passedShipping = ["shipping", "delivered", "completed", "returning", "returned"].includes(status);

    const shippingStep = {
        key: "shipping",
        label: "Đã Giao Cho ĐVVC",
        time: shippingTs,
        icon: Truck,
        state: passedShipping ? (status === "shipping" ? "current" : "done") : passedPreparation ? "pending" : "pending",
    };

    const deliveredTs = ts("delivered") || ts("completed");
    const passedDelivered = ["delivered", "completed", "returning", "returned"].includes(status);

    const deliveredStep = {
        key: "delivered",
        label: "Đã Nhận Được Hàng",
        time: deliveredTs,
        icon: PackageCheck,
        state: passedDelivered ? (status === "delivered" ? "current" : "done") : "pending",
    };

    const reviewStep = {
        key: "review",
        label: "Đánh Giá",
        time: ts("completed"),
        icon: Star,
        state: status === "completed" ? "done" : status === "delivered" ? "current" : "pending",
    };

    if (status === "cancelled" || status === "failed") {
        const steps = [placedStep];
        if (hasPaid || confirmedTs) {
            steps.push({ ...paymentOrConfirmStep, state: "done" });
        }
        if (shippingTs) {
            steps.push({ ...shippingStep, state: "done" });
        }
        steps.push({
            key: status,
            label: status === "failed" ? "Thanh Toán Thất Bại" : "Đơn Hàng Đã Hủy",
            time: ts(status),
            icon: XCircle,
            state: "danger",
        });
        return steps;
    }

    if (status === "returning" || status === "returned") {
        const steps = [
            placedStep,
            { ...paymentOrConfirmStep, state: "done" },
            { ...shippingStep, state: "done" },
            { ...deliveredStep, state: "done" },
            {
                key: "returning",
                label: "Đang Hoàn Trả",
                time: ts("returning"),
                icon: RotateCcw,
                state: status === "returned" ? "done" : "current",
            },
        ];
        if (status === "returned") {
            steps.push({
                key: "returned",
                label: "Hoàn Trả Thành Công",
                time: ts("returned"),
                icon: CheckCircle2,
                state: "done",
            });
        }
        return steps;
    }

    return [placedStep, paymentOrConfirmStep, shippingStep, deliveredStep, reviewStep];
};

export default function OrderTimeline({ order }) {
    const [showLogs, setShowLogs] = useState(false);

    const rawTimeline = order?.timeline;
    const timelineEvents = useMemo(
        () => (Array.isArray(rawTimeline) ? rawTimeline : []),
        [rawTimeline]
    );

    const byStatus = useMemo(() => {
        const map = new Map();
        for (const item of timelineEvents) {
            if (!item?.toStatus) continue;
            const key = item.toStatus.toLowerCase();
            if (!map.has(key)) {
                map.set(key, item);
            }
        }
        return map;
    }, [timelineEvents]);

    const steps = useMemo(() => buildStepsForOrder(order, byStatus), [order, byStatus]);
    const reversedLogs = useMemo(() => [...timelineEvents].reverse(), [timelineEvents]);

    const getCircleClasses = (state) => {
        if (state === "done") {
            return "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-400";
        }
        if (state === "current") {
            return "border-[#c2a45a] bg-[#c2a45a] text-white dark:text-black shadow-[0_0_0_4px_rgba(194,164,90,0.18)]";
        }
        if (state === "danger") {
            return "border-red-500 bg-red-500/15 text-red-600 dark:border-red-400 dark:bg-red-500/20 dark:text-red-400";
        }
        return "border-borderColor bg-primary text-textMuted";
    };

    const getConnectorClass = (leftState, rightState) => {
        if (rightState === "danger") return "bg-red-400/70";
        if (leftState === "done" && (rightState === "done" || rightState === "current")) {
            return "bg-emerald-500 dark:bg-emerald-400";
        }
        return "bg-borderColor";
    };

    return (
        <div className="bg-secondary rounded-lg p-6 md:p-8 border border-borderColor mb-8 relative z-10 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-borderColor">
                <h2 className="text-xs font-bold text-textPrimary uppercase tracking-widest flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-accentGold" />
                    Hành trình đơn hàng
                </h2>
                {reversedLogs.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setShowLogs((prev) => !prev)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-accentGold hover:text-accentHover transition-colors"
                    >
                        {showLogs ? "Thu gọn nhật ký" : `Xem chi tiết (${reversedLogs.length} mốc)`}
                        {showLogs ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                )}
            </div>

            {/* Desktop Horizontal Stepper */}
            <div className="hidden md:flex items-start justify-between gap-2">
                {steps.map((step, index) => {
                    const Icon = step.icon;
                    const nextStep = steps[index + 1];
                    const formattedTime = formatTimestamp(step.time);

                    return (
                        <div key={step.key} className="flex-1 flex flex-col items-center text-center relative">
                            {index < steps.length - 1 && (
                                <div
                                    className={`absolute top-6 left-1/2 w-full h-[3px] -z-0 ${getConnectorClass(step.state, nextStep?.state)}`}
                                />
                            )}
                            <div
                                className={`relative z-10 w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${getCircleClasses(step.state)}`}
                            >
                                <Icon className="w-5 h-5" />
                            </div>
                            <p
                                className={`mt-3 text-xs font-semibold leading-snug px-1 ${step.state === "pending"
                                    ? "text-textMuted"
                                    : step.state === "danger"
                                        ? "text-red-500 dark:text-red-400"
                                        : "text-textPrimary"
                                    }`}
                            >
                                {step.label}
                            </p>
                            {step.subLabel && (
                                <p className="mt-0.5 text-[11px] font-medium text-textSecondary whitespace-nowrap">
                                    {step.subLabel}
                                </p>
                            )}
                            {formattedTime && (
                                <p className="mt-1 text-[11px] text-textSecondary font-mono">
                                    {formattedTime}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Mobile Vertical Stepper */}
            <div className="md:hidden space-y-4">
                {steps.map((step, index) => {
                    const Icon = step.icon;
                    const formattedTime = formatTimestamp(step.time);
                    const isLast = index === steps.length - 1;

                    return (
                        <div key={step.key} className="flex items-start gap-3.5 relative">
                            {!isLast && (
                                <div
                                    className={`absolute left-[18px] top-9 bottom-[-16px] w-[2px] ${getConnectorClass(step.state, steps[index + 1]?.state)}`}
                                />
                            )}
                            <div
                                className={`relative z-10 w-9 h-9 rounded-full border-2 shrink-0 flex items-center justify-center ${getCircleClasses(step.state)}`}
                            >
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="pt-1">
                                <p
                                    className={`text-sm font-medium ${step.state === "pending"
                                        ? "text-textMuted"
                                        : step.state === "danger"
                                            ? "text-red-500 dark:text-red-400"
                                            : "text-textPrimary"
                                        }`}
                                >
                                    {step.label}
                                </p>
                                {step.subLabel && (
                                    <p className="text-xs font-medium text-textSecondary whitespace-nowrap mt-0.5">
                                        {step.subLabel}
                                    </p>
                                )}
                                {formattedTime && (
                                    <p className="text-[11px] text-textSecondary font-mono mt-0.5">
                                        {formattedTime}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Expandable Audit Log */}
            {showLogs && reversedLogs.length > 0 && (
                <div className="mt-6 pt-5 border-t border-borderColor space-y-3">
                    {reversedLogs.map((log, idx) => {
                        const meta = getOrderStatusMeta(log.toStatus);
                        const actorLabel = ACTOR_LABELS[log.changedBy] || log.changedBy || "Hệ thống";
                        const formatted = formatTimestamp(log.createdAt);
                        return (
                            <div
                                key={log.historyId || `${log.toStatus}-${idx}`}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs py-2 px-3 rounded-lg bg-primary/60 border border-borderColor/70"
                            >
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${meta.badgeClass}`}>
                                        {meta.label}
                                    </span>
                                    <span className="text-textPrimary font-medium">{log.note || meta.label}</span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-textSecondary shrink-0">
                                    <span>{actorLabel}</span>
                                    {formatted && (
                                        <>
                                            <span>•</span>
                                            <span className="font-mono">{formatted}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
