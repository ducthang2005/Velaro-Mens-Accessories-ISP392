import { useState } from "react";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "../manager/ManagerModalShell";

function CreateAccountForm({ onClose, onSubmit, submitting }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "staff",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setError("");
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
            setError("Vui lòng nhập đầy đủ họ tên, email và mật khẩu tạm thời.");
            return;
        }
        setError("");
        const result = await onSubmit({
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
                Nhân sự có thể đổi mật khẩu sau khi đăng nhập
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
                    form="create-account-form"
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <UserPlus className="w-4 h-4" />
                    )}
                    <span>{submitting ? "Đang tạo..." : "Tạo tài khoản"}</span>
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
            icon={<UserPlus className="w-5 h-5" />}
            title="Tạo tài khoản nội bộ"
            subtitle="Cấp tài khoản truy cập hệ thống cho Quản lý hoặc Nhân viên"
            error={error}
            footer={footer}
        >
            <form id="create-account-form" onSubmit={handleSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label htmlFor="create-acc-name" className={MANAGER_LABEL_CLASS}>
                        Họ và tên
                    </label>
                    <input
                        id="create-acc-name"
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
                    <label htmlFor="create-acc-email" className={MANAGER_LABEL_CLASS}>
                        Email đăng nhập
                    </label>
                    <input
                        id="create-acc-email"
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
                    <label htmlFor="create-acc-password" className={MANAGER_LABEL_CLASS}>
                        Mật khẩu tạm thời
                    </label>
                    <div className="relative">
                        <input
                            id="create-acc-password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Nhập mật khẩu tạm thời..."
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
                    <label htmlFor="create-acc-role" className={MANAGER_LABEL_CLASS}>
                        Vai trò
                    </label>
                    <select
                        id="create-acc-role"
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

export default function CreateAccountModal({ isOpen, onClose, onSubmit, submitting = false }) {
    if (!isOpen) return null;
    return (
        <CreateAccountForm
            onClose={onClose}
            onSubmit={onSubmit}
            submitting={submitting}
        />
    );
}
