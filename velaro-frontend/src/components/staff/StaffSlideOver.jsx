import { useEffect } from "react";
import { X } from "lucide-react";

export default function StaffSlideOver({
    isOpen,
    onClose,
    title,
    subtitle,
    headerBadge,
    footer,
    children,
}) {
    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose?.();
        };
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={title || "Chi tiết"}
        >
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer / Mobile Sheet */}
            <div className="relative z-10 flex w-full max-h-[92dvh] sm:max-h-none sm:h-full sm:max-w-[500px] flex-col overflow-hidden rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-borderColor bg-white text-textPrimary shadow-2xl dark:bg-[#161616]">
                {/* Drag handle indicator on mobile */}
                <div className="flex justify-center pt-2 pb-1 sm:hidden">
                    <span className="h-1 w-10 rounded-full bg-borderColor" />
                </div>

                {/* Sticky Header */}
                <div className="flex items-start justify-between gap-3 border-b border-borderColor px-4 py-3.5 sm:px-6 sm:py-4 shrink-0">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-base sm:text-lg font-bold tracking-tight text-textPrimary truncate">
                                {title}
                            </h2>
                            {headerBadge}
                        </div>
                        {subtitle && (
                            <p className="mt-0.5 text-xs text-textMuted truncate">{subtitle}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Đóng bảng chi tiết"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-borderColor bg-primary text-textSecondary transition-colors hover:border-accentGold hover:text-textPrimary cursor-pointer dark:bg-[#222222]"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-4">
                    {children}
                </div>

                {/* Sticky Footer */}
                {footer && (
                    <div className="shrink-0 border-t border-borderColor bg-primary/80 px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-sm dark:bg-[#1a1a1a]/95 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
