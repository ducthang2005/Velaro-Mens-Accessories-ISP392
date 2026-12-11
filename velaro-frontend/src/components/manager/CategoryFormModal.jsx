import { FolderTree, Loader2, Save } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

export default function CategoryFormModal({
    isOpen,
    editItem,
    form,
    setForm,
    formError,
    submitting,
    onClose,
    onSubmit,
}) {
    const handleFormSubmit = (e) => {
        e.preventDefault();
        onSubmit();
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                <span className="text-red-500">*</span> Tên danh mục là bắt buộc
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
                    form="category-form"
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>
                        {submitting ? "Đang lưu..." : editItem ? "Cập nhật" : "Lưu danh mục"}
                    </span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen={isOpen}
            onClose={onClose}
            submitting={submitting}
            maxWidthClass="max-w-lg"
            icon={<FolderTree className="w-5 h-5" />}
            title={editItem ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
            subtitle={
                editItem
                    ? `Mã danh mục #${editItem.categoryId} · Cập nhật tên và mô tả phân loại`
                    : "Tạo danh mục mới để phân nhóm sản phẩm trên cửa hàng"
            }
            error={formError}
            footer={footer}
        >
            <form id="category-form" onSubmit={handleFormSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label className={MANAGER_LABEL_CLASS}>
                        Tên danh mục <span className="text-red-500">*</span>
                    </label>
                    <input
                        className={MANAGER_INPUT_CLASS}
                        value={form.categoryName}
                        onChange={(e) =>
                            setForm((prev) => ({ ...prev, categoryName: e.target.value }))
                        }
                        placeholder="VD: Mắt kính, Ví da, Thắt lưng..."
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                            Mô tả
                        </label>
                        <span className="text-[11px] text-textMuted">
                            {form.description?.length || 0} ký tự
                        </span>
                    </div>
                    <textarea
                        className={`${MANAGER_INPUT_CLASS} resize-y min-h-[96px]`}
                        rows={4}
                        value={form.description}
                        onChange={(e) =>
                            setForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        placeholder="Nhập mô tả ngắn cho danh mục sản phẩm..."
                    />
                </div>
            </form>
        </ManagerModalShell>
    );
}
