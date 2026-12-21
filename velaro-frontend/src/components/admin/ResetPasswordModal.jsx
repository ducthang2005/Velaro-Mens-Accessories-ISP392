import { useState } from "react";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "../manager/ManagerModalShell";

export default function ResetPasswordModal({
    isOpen,
    account,
    result,
    submitting = false,
    onConfirm,
    onClose,
}) {
    const [copied, setCopied] = useState(false);

    if (!isOpen || !account) return null;

    const handleCopy = async () => {
        if (!result?.temporaryPassword) return;
        try {
            await navigator.clipboard.writeText(result.temporaryPassword);
            setCopied(true);
            toast.success("Đã sao chép mật khẩu tạm thời");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Không thể tự động sao chép, vui lòng copy thủ công");
        }
    };

    const footer = result ? (
        <button
            type="button"
            onClick={onClose}
            className={`${MANAGER_PRIMARY_BTN_CLASS} ml-auto`}
        >
            <span>Đóng</span>
        </button>
    ) : (
        <div className="flex items-center gap-2.5 ml-auto">
            <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className={MANAGER_CANCEL_BTN_CLASS}
            >
                Hủy
            </button>
            <button
                type="button"
                onClick={() => onConfirm(account)}
                disabled={submitting}
                className={MANAGER_PRIMARY_BTN_CLASS}
            >
                {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <KeyRound className="w-4 h-4" />
                )}
                <span>{submitting ? "Đang tạo mật khẩu..." : "Cấp mật khẩu tạm"}</span>
            </button>
        </div>
    );

    return (
        <ManagerModalShell
            isOpen
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-md"
            icon={<KeyRound className="w-5 h-5" />}
            title={result ? "Mật khẩu tạm đã được tạo" : "Đặt lại mật khẩu tài khoản"}
            subtitle={account.email}
            footer={footer}
        >
            {result ? (
                <div className={MANAGER_CARD_CLASS}>
                    <p className="text-xs text-textSecondary leading-relaxed">
                        Mật khẩu cũ của tài khoản{" "}
                        <strong className="text-textPrimary">{result.email}</strong> đã được thay thế.
                        Vui lòng sao chép và gửi mật khẩu tạm bên dưới cho người dùng (chỉ hiển thị 1 lần):
                    </p>

                    <div className="flex items-center justify-between gap-2 rounded-xl border border-accentGold/40 bg-primary px-3.5 py-2.5">
                        <code className="font-mono text-sm font-bold tracking-wider text-accentGold select-all">
                            {result.temporaryPassword}
                        </code>
                        <button
                            type="button"
                            onClick={() => void handleCopy()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-borderColor bg-secondary px-2.5 py-1.5 text-xs font-semibold text-textPrimary hover:border-accentGold cursor-pointer"
                        >
                            {copied ? (
                                <>
                                    <Check size={14} className="text-emerald-500" />
                                    <span>Đã chép</span>
                                </>
                            ) : (
                                <>
                                    <Copy size={14} />
                                    <span>Sao chép</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            ) : (
                <div className={MANAGER_CARD_CLASS}>
                    <p className="text-sm text-textPrimary leading-relaxed">
                        Hệ thống sẽ tạo ngẫu nhiên một mật khẩu tạm thời mới cho{" "}
                        <strong>{account.name}</strong> ({account.email}).
                    </p>
                    <p className="text-xs text-textMuted">
                        Thao tác này sẽ được ghi nhận vào Nhật ký bảo mật kèm tài khoản Admin thực hiện.
                    </p>
                </div>
            )}
        </ManagerModalShell>
    );
}
