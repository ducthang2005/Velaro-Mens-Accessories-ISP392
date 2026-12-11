import { useEffect, useId } from "react";
import { AlertCircle, X } from "lucide-react";

export const MANAGER_INPUT_CLASS =
    "w-full rounded-lg border border-borderColor bg-primary px-3.5 py-2.5 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a] focus:ring-2 focus:ring-[#c2a45a]/20 transition";

export const MANAGER_LABEL_CLASS =
    "block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1.5";

export const MANAGER_CARD_CLASS =
    "rounded-xl border border-borderColor bg-secondary/45 p-4 sm:p-5 space-y-4";

export const MANAGER_CANCEL_BTN_CLASS =
    "px-4 py-2.5 rounded-lg border border-borderColor bg-primary text-sm font-medium text-textSecondary hover:text-textPrimary hover:bg-tertiary transition cursor-pointer disabled:opacity-50";

export const MANAGER_PRIMARY_BTN_CLASS =
    "px-5 py-2.5 rounded-lg bg-[#c2a45a] hover:bg-accentHover text-white dark:text-black text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60";

/**
 * Khung vỏ modal chuẩn Velaro cho toàn bộ các màn hình quản trị Manager.
 * Hỗ trợ đóng bằng Escape / click nền ngoài, sticky header & footer, Light/Dark mode.
 */
export default function ManagerModalShell({
    isOpen,
    onClose,
    title,
    subtitle,
    icon,
    maxWidthClass = "max-w-lg",
    submitting = false,
    error = "",
    footer,
    children,
}) {
    const titleId = useId();

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !submitting) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, submitting, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-6"
            onClick={(e) => {
                if (e.target === e.currentTarget && !submitting) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-primary border border-borderColor shadow-2xl`}
            >
                {/* Sticky Header */}
                <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-borderColor bg-secondary/70 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        {icon && (
                            <div className="w-10 h-10 rounded-xl bg-[#c2a45a]/15 border border-[#c2a45a]/30 text-[#c2a45a] flex items-center justify-center shrink-0">
                                {icon}
                            </div>
                        )}
                        <div className="min-w-0">
                            <h2
                                id={titleId}
                                className="text-base sm:text-lg font-bold text-textPrimary truncate"
                            >
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="text-xs text-textSecondary truncate">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Đóng hộp thoại"
                        className="w-9 h-9 rounded-lg border border-borderColor bg-primary/70 text-textSecondary hover:text-textPrimary hover:border-[#c2a45a] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5 custom-scrollbar">
                    {error && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                    {children}
                </div>

                {/* Sticky Footer */}
                {footer && (
                    <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-borderColor bg-secondary/70 flex items-center justify-between gap-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
