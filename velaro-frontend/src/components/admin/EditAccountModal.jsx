import { useState } from "react";
import { Eye, EyeOff, Loader2, Save, UserCog } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "../manager/ManagerModalShell";

function EditAccountForm({ account, onClose, onSubmit, submitting }) {
    const [formData, setFormData] = useState(() => ({
        name: account?.name || "",
        email: account?.email || "",
        password: "",
        role: account?.role || "staff",
    }));
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setError("");
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.email.trim()) {
            setError("Họ tên và email không được để trống.");
            return;
        }
        setError("");
        const result = await onSubmit(account.id, {
            ...formData,
            name: formData.name.trim(),
            email: formData.email.trim(),
        });
        if (result && result.ok === false && result.error) {
            setError(result.error);
        }
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                Để trống mật khẩu nếu giữ nguyên mật khẩu cũ
            </span>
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
                    type="submit"
                    form="edit-account-form"
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Save className="w-4 h-4" />
                    )}
                    <span>{submitting ? "Đang lưu..." : "Lưu thay đổi"}</span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-lg"
            icon={<UserCog className="w-5 h-5" />}
            title="Chỉnh sửa tài khoản nội bộ"
            subtitle={account?.email || "Cập nhật thông tin và phân quyền nhân sự"}
            error={error}
            footer={footer}
        >
            <form id="edit-account-form" onSubmit={handleSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label htmlFor="edit-acc-name" className={MANAGER_LABEL_CLASS}>
                        Họ và tên
                    </label>
                    <input
                        id="edit-acc-name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Nguyễn Văn A"
                        className={MANAGER_INPUT_CLASS}
                    />
                </div>

                <div>
                    <label htmlFor="edit-acc-email" className={MANAGER_LABEL_CLASS}>
                        Email đăng nhập
                    </label>
                    <input
                        id="edit-acc-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="staff@velaro.vn"
                        className={MANAGER_INPUT_CLASS}
                    />
                </div>

                <div>
                    <label htmlFor="edit-acc-password" className={MANAGER_LABEL_CLASS}>
                        Mật khẩu mới (tùy chọn)
                    </label>
                    <div className="relative">
                        <input
                            id="edit-acc-password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Để trống nếu không đổi mật khẩu"
                            className={`${MANAGER_INPUT_CLASS} pr-10`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                        >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                <div>
                    <label htmlFor="edit-acc-role" className={MANAGER_LABEL_CLASS}>
                        Vai trò
                    </label>
                    <select
                        id="edit-acc-role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        className={`${MANAGER_INPUT_CLASS} cursor-pointer`}
                    >
                        <option value="staff">Nhân viên (Staff)</option>
                        <option value="manager">Quản lý (Manager)</option>
                    </select>
                </div>
            </form>
        </ManagerModalShell>
    );
}

export default function EditAccountModal({
    isOpen,
    onClose,
    onSubmit,
    account,
    submitting = false,
}) {
    if (!isOpen || !account) return null;
    return (
        <EditAccountForm
            key={account.id}
            account={account}
            onClose={onClose}
            onSubmit={onSubmit}
            submitting={submitting}
        />
    );
}
