import { useState } from "react";
import { Award, Loader2, Save, Upload, X } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

function BrandModalInner({ onClose, onSubmit, initialData, isSubmitting }) {
    const [form, setForm] = useState({
        brandName: initialData?.brandName || "",
        description: initialData?.description || "",
    });
    const [logoFile, setLogoFile] = useState(null);
    const [previewLogo, setPreviewLogo] = useState(initialData?.logoUrl || null);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setLogoFile(file);
            setPreviewLogo(URL.createObjectURL(file));
        }
    };

    const handleRemovePreview = () => {
        setLogoFile(null);
        setPreviewLogo(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            form,
            logoFile,
            existingLogoUrl: previewLogo ? initialData?.logoUrl : null,
        });
    };

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                <span className="text-red-500">*</span> Tên thương hiệu là bắt buộc
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className={MANAGER_CANCEL_BTN_CLASS}
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    form="brand-form"
                    disabled={isSubmitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>
                        {isSubmitting
                            ? "Đang lưu..."
                            : initialData
                                ? "Cập nhật"
                                : "Lưu thương hiệu"}
                    </span>
                </button>
            </div>
        </>
    );

    return (
        <ManagerModalShell
            isOpen
            onClose={onClose}
            submitting={isSubmitting}
            maxWidthClass="max-w-lg"
            icon={<Award className="w-5 h-5" />}
            title={initialData ? "Chỉnh sửa thương hiệu" : "Thêm thương hiệu mới"}
            subtitle={
                initialData
                    ? `Mã thương hiệu #${initialData.brandId} · Cập nhật tên, logo và mô tả`
                    : "Khai báo thương hiệu đối tác và tải lên logo nhận diện"
            }
            footer={footer}
        >
            <form id="brand-form" onSubmit={handleSubmit} className={MANAGER_CARD_CLASS}>
                <div>
                    <label className={MANAGER_LABEL_CLASS}>
                        Tên thương hiệu <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        required
                        className={MANAGER_INPUT_CLASS}
                        value={form.brandName}
                        onChange={(e) => setForm((prev) => ({ ...prev, brandName: e.target.value }))}
                        placeholder="VD: Louis Vuitton, Lacoste..."
                    />
                </div>

                <div>
                    <label className={MANAGER_LABEL_CLASS}>Logo thương hiệu</label>
                    {previewLogo ? (
                        <div className="relative flex items-center gap-4 rounded-xl border border-borderColor bg-primary p-3.5">
                            <div className="w-20 h-20 rounded-xl border border-borderColor bg-secondary/70 p-2 flex items-center justify-center shrink-0">
                                <img
                                    src={previewLogo}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className="flex-1 min-w-0 space-y-2">
                                <p className="text-xs font-medium text-textPrimary truncate">
                                    {logoFile ? logoFile.name : "Logo hiện tại của thương hiệu"}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-borderColor bg-secondary hover:border-[#c2a45a] px-3 py-1.5 text-xs font-medium text-textPrimary cursor-pointer transition">
                                        <Upload className="w-3.5 h-3.5 text-[#c2a45a]" />
                                        Đổi logo
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="sr-only"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleRemovePreview}
                                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1.5 text-xs font-medium text-red-500 transition cursor-pointer"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                        Gỡ ảnh
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-borderColor hover:border-[#c2a45a] bg-primary/60 hover:bg-[#c2a45a]/5 px-4 py-5 text-center cursor-pointer transition">
                            <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-[#c2a45a]">
                                <Upload className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-textPrimary">
                                    Nhấn để chọn ảnh logo từ máy
                                </p>
                                <p className="text-[11px] text-textMuted mt-0.5">
                                    PNG nền trong suốt, SVG hoặc JPG
                                </p>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="sr-only"
                            />
                        </label>
                    )}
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
                        rows={3}
                        className={`${MANAGER_INPUT_CLASS} resize-y min-h-[88px]`}
                        value={form.description}
                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Mô tả ngắn gọn về thương hiệu..."
                    />
                </div>
            </form>
        </ManagerModalShell>
    );
}

export default function BrandModal({ isOpen, onClose, onSubmit, initialData, isSubmitting }) {
    if (!isOpen) return null;

    return (
        <BrandModalInner
            key={initialData?.brandId ?? "new-brand"}
            onClose={onClose}
            onSubmit={onSubmit}
            initialData={initialData}
            isSubmitting={isSubmitting}
        />
    );
}
