import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = "OK",
    cancelText = "Hủy",
    confirmVariant = "danger",
    loading = false,
}) => {
    if (!isOpen) return null;

    const isGold = confirmVariant === "gold";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget && !loading && onCancel) {
                    onCancel();
                }
            }}
        >
            <div className="bg-primary border border-borderColor rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-7 relative">
                <button
                    type="button"
                    aria-label="Đóng"
                    disabled={loading}
                    onClick={onCancel}
                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-textSecondary hover:bg-secondary hover:text-textPrimary transition cursor-pointer disabled:opacity-50"
                >
                    <X size={16} />
                </button>

                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${
                        isGold
                            ? "bg-accentGold/12 text-accentGold border border-accentGold/25"
                            : "bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/25"
                    }`}
                >
                    <AlertTriangle size={20} />
                </div>

                <h3 className="text-lg font-bold text-textPrimary mb-2 pr-6 text-balance">
                    {title}
                </h3>
                <p className="text-textSecondary text-sm mb-6 leading-relaxed text-pretty">
                    {message}
                </p>

                <div className="flex items-center justify-end gap-3">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onCancel}
                        className="rounded-xl border border-borderColor bg-secondary/50 hover:bg-secondary px-4 py-2.5 text-xs sm:text-sm font-semibold text-textPrimary transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition shadow-xs cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                            isGold
                                ? "bg-accentGold hover:bg-accentHover text-white dark:text-black"
                                : "bg-rose-600 hover:bg-rose-700 text-white"
                        }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
