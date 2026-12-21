import { useCallback, useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    Lock,
    Plus,
    RefreshCw,
    RotateCcw,
    Search,
    Shield,
    UserCheck,
    Users,
    X,
} from "lucide-react";
import { toast } from "react-toastify";
import InternalAccountsTable from "../../components/admin/InternalAccountsTable";
import CreateAccountModal from "../../components/admin/CreateAccountModal";
import EditAccountModal from "../../components/admin/EditAccountModal";
import ResetPasswordModal from "../../components/admin/ResetPasswordModal";
import ConfirmModal from "../../components/common/ConfirmModal";
import adminService from "../../services/adminService";
import { useInternalAccounts } from "../../context/InternalAccountsContext";
import {
    computeAccountMetrics,
    filterInternalAccounts,
} from "../../utils/adminDashboardHelpers";

function extractErrorMessage(error, fallback) {
    if (typeof error === "string" && error.trim()) return error;
    return error?.response?.data?.message || error?.message || fallback;
}

export default function InternalAccounts() {
    const [activeTab, setActiveTab] = useState("internal"); // "internal" | "customers"
    const [customers, setCustomers] = useState([]);
    const [loadingCustomers, setLoadingCustomers] = useState(false);

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [accountToEdit, setAccountToEdit] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [resetTarget, setResetTarget] = useState(null);
    const [resetResult, setResetResult] = useState(null);
    const [resettingPassword, setResettingPassword] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [togglingId, setTogglingId] = useState(null);
    const [submittingModal, setSubmittingModal] = useState(false);

    const { accounts, setAccounts, isLoading, fetchAccounts } = useInternalAccounts();

    const loadCustomers = useCallback(async () => {
        setLoadingCustomers(true);
        try {
            const list = await adminService.getCustomerAccounts();
            setCustomers(
                list.map((acc) => ({
                    id: acc.accountId,
                    name: acc.fullName,
                    email: acc.email,
                    phone: acc.phone,
                    role: acc.role,
                    status: acc.status,
                }))
            );
        } catch (error) {
            console.error(error);
            toast.error(extractErrorMessage(error, "Không tải được danh sách khách hàng"));
        } finally {
            setLoadingCustomers(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === "customers" && customers.length === 0) {
            void loadCustomers();
        }
    }, [activeTab, customers.length, loadCustomers]);

    const currentSourceList = activeTab === "internal" ? accounts : customers;
    const currentLoading = activeTab === "internal" ? isLoading : loadingCustomers;

    const internalMetrics = useMemo(() => computeAccountMetrics(accounts), [accounts]);
    const customerMetrics = useMemo(() => computeAccountMetrics(customers), [customers]);

    const filteredAccounts = useMemo(
        () =>
            filterInternalAccounts(currentSourceList, {
                searchTerm,
                selectedRole: activeTab === "internal" ? selectedRole : "ALL",
                selectedStatus,
            }),
        [currentSourceList, searchTerm, selectedRole, selectedStatus, activeTab]
    );

    const hasActiveFilters =
        searchTerm.trim() !== "" ||
        (activeTab === "internal" && selectedRole !== "ALL") ||
        selectedStatus !== "ALL";

    const handleResetFilters = () => {
        setSearchTerm("");
        setSelectedRole("ALL");
        setSelectedStatus("ALL");
    };

    const handleTabChange = (nextTab) => {
        setActiveTab(nextTab);
        setSearchTerm("");
        setSelectedRole("ALL");
        setSelectedStatus("ALL");
    };

    const handleRefreshCurrent = () => {
        if (activeTab === "internal") {
            void fetchAccounts();
        } else {
            void loadCustomers();
        }
    };

    const handleToggleStatus = async (accountId) => {
        if (togglingId === accountId) return;
        setTogglingId(accountId);
        try {
            await adminService.toggleAccountStatus(accountId);
            const toggleMapper = (prev) =>
                prev.map((acc) => {
                    if (acc.id === accountId) {
                        const nextStatus = acc.status === "active" ? "inactive" : "active";
                        return { ...acc, status: nextStatus };
                    }
                    return acc;
                });

            if (activeTab === "internal") {
                setAccounts(toggleMapper);
            } else {
                setCustomers(toggleMapper);
            }
            toast.success("Đã cập nhật trạng thái tài khoản");
        } catch (error) {
            console.error(error);
            toast.error(extractErrorMessage(error, "Thay đổi trạng thái thất bại!"));
        } finally {
            setTogglingId(null);
        }
    };

    const handleCreateAccount = async (formData) => {
        setSubmittingModal(true);
        try {
            await adminService.createInternalAccount({
                fullName: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
            });
            toast.success("Tạo tài khoản nội bộ thành công!");
            setIsCreateOpen(false);
            await fetchAccounts();
            return { ok: true };
        } catch (error) {
            console.error(error);
            const msg = extractErrorMessage(error, "Tạo tài khoản thất bại do lỗi hệ thống.");
            toast.error(msg);
            return { ok: false, error: msg };
        } finally {
            setSubmittingModal(false);
        }
    };

    const handleEdit = (account) => {
        setAccountToEdit(account);
        setIsEditOpen(true);
    };

    const handleEditSubmit = async (accountId, formData) => {
        setSubmittingModal(true);
        try {
            await adminService.updateInternalAccount(accountId, {
                fullName: formData.name,
                email: formData.email,
                role: formData.role,
                ...(formData.password ? { password: formData.password } : {}),
            });
            toast.success("Cập nhật tài khoản thành công!");
            setIsEditOpen(false);
            setAccountToEdit(null);
            await fetchAccounts();
            return { ok: true };
        } catch (error) {
            console.error(error);
            const msg = extractErrorMessage(error, "Cập nhật tài khoản thất bại!");
            toast.error(msg);
            return { ok: false, error: msg };
        } finally {
            setSubmittingModal(false);
        }
    };

    const handleConfirmResetPassword = async (account) => {
        setResettingPassword(true);
        try {
            const res = await adminService.resetAccountPassword(account.id);
            setResetResult(res);
            toast.success("Đã cấp mật khẩu tạm thời mới");
        } catch (error) {
            console.error(error);
            toast.error(extractErrorMessage(error, "Đặt lại mật khẩu thất bại!"));
        } finally {
            setResettingPassword(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        const targetId = deleteTarget.id;
        setDeleteTarget(null);
        try {
            await adminService.deleteInternalAccount(targetId);
            toast.success("Đã xóa tài khoản nội bộ");
            await fetchAccounts();
        } catch (error) {
            console.error(error);
            toast.error(extractErrorMessage(error, "Xóa tài khoản thất bại!"));
        }
    };

    const kpiCards =
        activeTab === "internal"
            ? [
                  {
                      id: "total",
                      title: "Tổng nhân sự",
                      value: internalMetrics.total,
                      subtitle: "Tài khoản nội bộ",
                      icon: Users,
                      accentClass: "text-textPrimary",
                      iconBgClass: "bg-accentGold/10 border-accentGold/25 text-accentGold",
                      active: selectedRole === "ALL" && selectedStatus === "ALL",
                      onClick: () => {
                          setSelectedRole("ALL");
                          setSelectedStatus("ALL");
                      },
                  },
                  {
                      id: "manager",
                      title: "Quản lý (Manager)",
                      value: internalMetrics.managers,
                      subtitle: "Điều hành cửa hàng",
                      icon: Shield,
                      accentClass: "text-amber-600 dark:text-amber-400",
                      iconBgClass: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
                      active: selectedRole === "manager",
                      onClick: () => setSelectedRole((prev) => (prev === "manager" ? "ALL" : "manager")),
                  },
                  {
                      id: "staff",
                      title: "Nhân viên (Staff)",
                      value: internalMetrics.staffs,
                      subtitle: "Xử lý đơn & CSKH",
                      icon: UserCheck,
                      accentClass: "text-blue-600 dark:text-blue-400",
                      iconBgClass: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
                      active: selectedRole === "staff",
                      onClick: () => setSelectedRole((prev) => (prev === "staff" ? "ALL" : "staff")),
                  },
                  {
                      id: "active",
                      title: "Đang hoạt động",
                      value: internalMetrics.active,
                      subtitle: `${internalMetrics.inactive} tài khoản đang khóa`,
                      icon: CheckCircle2,
                      accentClass: "text-emerald-600 dark:text-emerald-400",
                      iconBgClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                      active: selectedStatus === "active",
                      onClick: () => setSelectedStatus((prev) => (prev === "active" ? "ALL" : "active")),
                  },
              ]
            : [
                  {
                      id: "cust-total",
                      title: "Tổng khách hàng",
                      value: customerMetrics.total,
                      subtitle: "Tài khoản mua hàng",
                      icon: Users,
                      accentClass: "text-textPrimary",
                      iconBgClass: "bg-accentGold/10 border-accentGold/25 text-accentGold",
                      active: selectedStatus === "ALL",
                      onClick: () => setSelectedStatus("ALL"),
                  },
                  {
                      id: "cust-active",
                      title: "Đang hoạt động",
                      value: customerMetrics.active,
                      subtitle: "Được phép đăng nhập & đặt hàng",
                      icon: CheckCircle2,
                      accentClass: "text-emerald-600 dark:text-emerald-400",
                      iconBgClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
                      active: selectedStatus === "active",
                      onClick: () => setSelectedStatus((prev) => (prev === "active" ? "ALL" : "active")),
                  },
                  {
                      id: "cust-locked",
                      title: "Đang tạm khóa",
                      value: customerMetrics.inactive,
                      subtitle: "Chặn đăng nhập",
                      icon: Lock,
                      accentClass: "text-rose-600 dark:text-rose-400",
                      iconBgClass: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
                      active: selectedStatus === "inactive",
                      onClick: () => setSelectedStatus((prev) => (prev === "inactive" ? "ALL" : "inactive")),
                  },
              ];

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl lg:text-[28px]">
                        Quản lý Tài khoản (IAM)
                    </h1>
                    <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                        Quản lý nhân sự nội bộ, khóa/mở tài khoản khách hàng vi phạm và cấp lại mật khẩu
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleRefreshCurrent}
                        disabled={currentLoading}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                    >
                        <RefreshCw
                            size={14}
                            className={currentLoading ? "animate-spin text-accentGold" : ""}
                        />
                        <span>Làm mới</span>
                    </button>

                    {activeTab === "internal" && (
                        <button
                            type="button"
                            onClick={() => setIsCreateOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-textPrimary px-4 py-2 text-xs font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                        >
                            <Plus size={15} />
                            <span>Tạo tài khoản</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Segment Tabs */}
            <div className="inline-flex rounded-2xl border border-borderColor bg-white p-1 shadow-xs dark:bg-[#1a1a1a]">
                <button
                    type="button"
                    onClick={() => handleTabChange("internal")}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        activeTab === "internal"
                            ? "bg-textPrimary text-primary shadow-xs"
                            : "text-textSecondary hover:text-textPrimary"
                    }`}
                >
                    Nhân sự nội bộ ({accounts.length})
                </button>
                <button
                    type="button"
                    onClick={() => handleTabChange("customers")}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        activeTab === "customers"
                            ? "bg-textPrimary text-primary shadow-xs"
                            : "text-textSecondary hover:text-textPrimary"
                    }`}
                >
                    Khách hàng
                </button>
            </div>

            {/* KPI Cards */}
            <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 ${
                    activeTab === "internal" ? "xl:grid-cols-4" : "md:grid-cols-3"
                }`}
            >
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.id}
                            type="button"
                            onClick={card.onClick}
                            className={`text-left rounded-2xl border bg-white p-4 sm:p-5 shadow-xs transition-all cursor-pointer dark:bg-[#1a1a1a] ${
                                card.active
                                    ? "border-accentGold ring-1 ring-accentGold/30"
                                    : "border-borderColor hover:border-accentGold/60"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-textMuted">
                                    {card.title}
                                </p>
                                <span
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${card.iconBgClass}`}
                                >
                                    <Icon size={16} />
                                </span>
                            </div>

                            {currentLoading && currentSourceList.length === 0 ? (
                                <div className="mt-3 space-y-2 animate-pulse">
                                    <div className="h-7 w-14 rounded-lg bg-tertiary" />
                                    <div className="h-3.5 w-24 rounded bg-tertiary" />
                                </div>
                            ) : (
                                <>
                                    <p
                                        className={`mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${card.accentClass}`}
                                    >
                                        {card.value}
                                    </p>
                                    <p className="mt-1.5 text-[11px] sm:text-xs text-textMuted truncate">
                                        {card.subtitle}
                                    </p>
                                </>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Search & Filters */}
            <div className="rounded-2xl border border-borderColor bg-white p-3.5 sm:p-4 shadow-xs dark:bg-[#1a1a1a]">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1 md:max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={
                                activeTab === "internal"
                                    ? "Tìm theo tên hoặc email..."
                                    : "Tìm theo tên, email hoặc SĐT..."
                            }
                            className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                aria-label="Xóa từ khóa"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {activeTab === "internal" && (
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                aria-label="Lọc theo vai trò"
                                className="rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs sm:text-sm text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#141414]"
                            >
                                <option value="ALL">Tất cả vai trò</option>
                                <option value="manager">Quản lý (Manager)</option>
                                <option value="staff">Nhân viên (Staff)</option>
                            </select>
                        )}

                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            aria-label="Lọc theo trạng thái"
                            className="rounded-xl border border-borderColor bg-primary px-3 py-2 text-xs sm:text-sm text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer dark:bg-[#141414]"
                        >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="inactive">Tạm khóa</option>
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/15 transition-colors cursor-pointer dark:text-rose-400"
                            >
                                <RotateCcw size={13} />
                                <span>Đặt lại</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Table / Mobile Cards */}
            {currentLoading && currentSourceList.length === 0 ? (
                <div className="rounded-2xl border border-borderColor bg-white p-4 space-y-3 dark:bg-[#1a1a1a]">
                    {[...Array(5)].map((_, idx) => (
                        <div key={`acc-skel-${idx}`} className="h-12 rounded-xl bg-tertiary/60 animate-pulse" />
                    ))}
                </div>
            ) : (
                <InternalAccountsTable
                    accounts={filteredAccounts}
                    mode={activeTab}
                    filterKey={`${activeTab}|${searchTerm}|${selectedRole}|${selectedStatus}`}
                    togglingId={togglingId}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleEdit}
                    onResetPassword={(acc) => {
                        setResetResult(null);
                        setResetTarget(acc);
                    }}
                    onRequestDelete={setDeleteTarget}
                />
            )}

            <CreateAccountModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSubmit={handleCreateAccount}
                submitting={submittingModal}
            />

            <EditAccountModal
                isOpen={isEditOpen}
                onClose={() => {
                    setIsEditOpen(false);
                    setAccountToEdit(null);
                }}
                onSubmit={handleEditSubmit}
                account={accountToEdit}
                submitting={submittingModal}
            />

            <ResetPasswordModal
                isOpen={!!resetTarget}
                account={resetTarget}
                result={resetResult}
                submitting={resettingPassword}
                onConfirm={handleConfirmResetPassword}
                onClose={() => {
                    setResetTarget(null);
                    setResetResult(null);
                }}
            />

            <ConfirmModal
                isOpen={!!deleteTarget}
                title="Xác nhận xóa tài khoản"
                message={
                    deleteTarget
                        ? `Bạn có chắc chắn muốn xóa tài khoản "${deleteTarget.name}" (${deleteTarget.email})? Nếu tài khoản đã phát sinh dữ liệu lịch sử, hãy dùng nút Tạm khóa.`
                        : ""
                }
                confirmText="Xóa tài khoản"
                cancelText="Hủy"
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
