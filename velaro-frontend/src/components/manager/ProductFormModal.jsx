import { useEffect } from "react";
import {
    AlertCircle,
    ImagePlus,
    Layers,
    Loader2,
    Package,
    Plus,
    Save,
    Trash2,
    Upload,
    X,
} from "lucide-react";

const INPUT_CLASS =
    "w-full rounded-lg border border-borderColor bg-primary px-3.5 py-2.5 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a] focus:ring-2 focus:ring-[#c2a45a]/20 transition";

const LABEL_CLASS = "block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-1.5";

export default function ProductFormModal({
    isOpen,
    editingId,
    form,
    setForm,
    formError,
    categories,
    brands,
    existingImages,
    thumbnailPreview,
    galleryPreviews,
    variants,
    submitting,
    onClose,
    onSubmit,
    onDeleteExistingImage,
    onThumbnailChange,
    onClearThumbnail,
    onGalleryChange,
    onRemoveNewGallery,
    onUpdateVariant,
    onAddVariantRow,
    onRemoveVariantRow,
}) {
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

    const totalImagesCount =
        (editingId ? existingImages.length : 0)
        + (thumbnailPreview ? 1 : 0)
        + galleryPreviews.length;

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
                aria-labelledby="product-modal-title"
                className="w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-primary border border-borderColor shadow-2xl"
            >
                {/* Sticky Header */}
                <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-borderColor bg-secondary/70 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#c2a45a]/15 border border-[#c2a45a]/30 text-[#c2a45a] flex items-center justify-center shrink-0">
                            <Package className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                            <h2
                                id="product-modal-title"
                                className="text-base sm:text-lg font-bold text-textPrimary truncate"
                            >
                                {editingId ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
                            </h2>
                            <p className="text-xs text-textSecondary truncate">
                                {editingId
                                    ? `Mã sản phẩm #${editingId} · Cập nhật thông tin, hình ảnh và biến thể`
                                    : "Điền thông tin cơ bản, hình ảnh và ít nhất một biến thể bán hàng"}
                            </p>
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
                    {formError && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{formError}</span>
                        </div>
                    )}

                    {/* 2-Column Layout: Basic Info + Images */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        {/* Left Column: Basic Info */}
                        <div className="lg:col-span-7 rounded-xl border border-borderColor bg-secondary/45 p-4 sm:p-5 space-y-4">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary pb-2.5 border-b border-borderColor/70">
                                Thông tin cơ bản
                            </h3>

                            {/* Product Name */}
                            <div>
                                <label className={LABEL_CLASS}>
                                    Tên sản phẩm <span className="text-red-500">*</span>
                                </label>
                                <input
                                    className={INPUT_CLASS}
                                    value={form.productName}
                                    onChange={(e) => setForm((prev) => ({ ...prev, productName: e.target.value }))}
                                    placeholder="VD: Kính mát Lacoste L6037SLB"
                                />
                            </div>

                            {/* Category & Brand */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                <div>
                                    <label className={LABEL_CLASS}>
                                        Danh mục <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={INPUT_CLASS}
                                        value={form.categoryId}
                                        onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                                    >
                                        <option value="">-- Chọn danh mục --</option>
                                        {categories.map((c) => (
                                            <option key={c.categoryId} value={c.categoryId}>
                                                {c.categoryName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={LABEL_CLASS}>
                                        Thương hiệu <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={INPUT_CLASS}
                                        value={form.brandId}
                                        onChange={(e) => setForm((prev) => ({ ...prev, brandId: e.target.value }))}
                                    >
                                        <option value="">-- Chọn thương hiệu --</option>
                                        {brands.map((b) => (
                                            <option key={b.brandId} value={b.brandId}>
                                                {b.brandName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Status Segmented Toggle */}
                            <div>
                                <label className={LABEL_CLASS}>Trạng thái hiển thị</label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    {[
                                        {
                                            value: "active",
                                            label: "Đang bán (Active)",
                                            activeClass: "border-emerald-500/60 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                                            dotClass: "bg-emerald-500",
                                        },
                                        {
                                            value: "inactive",
                                            label: "Ngừng bán (Inactive)",
                                            activeClass: "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400",
                                            dotClass: "bg-red-500",
                                        },
                                    ].map((opt) => {
                                        const selected = form.status === opt.value;
                                        return (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => setForm((prev) => ({ ...prev, status: opt.value }))}
                                                className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                                                    selected
                                                        ? opt.activeClass
                                                        : "border-borderColor bg-primary text-textSecondary hover:text-textPrimary"
                                                }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${selected ? opt.dotClass : "bg-textMuted/50"}`} />
                                                <span>{opt.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                                        Mô tả sản phẩm
                                    </label>
                                    <span className="text-[11px] text-textMuted">
                                        {(form.description || "").length} ký tự
                                    </span>
                                </div>
                                <textarea
                                    className={`${INPUT_CLASS} resize-y min-h-[116px] leading-relaxed`}
                                    rows={4}
                                    value={form.description}
                                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                    placeholder="Mô tả chất liệu, kiểu dáng, điểm nổi bật của sản phẩm..."
                                />
                            </div>
                        </div>

                        {/* Right Column: Images */}
                        <div className="lg:col-span-5 rounded-xl border border-borderColor bg-secondary/45 p-4 sm:p-5 space-y-4">
                            <div className="flex items-center justify-between pb-2.5 border-b border-borderColor/70">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary flex items-center gap-2">
                                    <ImagePlus className="w-4 h-4 text-[#c2a45a]" />
                                    Hình ảnh sản phẩm
                                </h3>
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-tertiary text-textSecondary">
                                    {totalImagesCount} ảnh
                                </span>
                            </div>

                            {/* Existing Images */}
                            {editingId && existingImages.length > 0 && (
                                <div>
                                    <p className="text-xs font-medium text-textSecondary mb-2">
                                        Ảnh hiện tại ({existingImages.length})
                                    </p>
                                    <div className="grid grid-cols-3 gap-2.5">
                                        {existingImages.map((img) => (
                                            <div
                                                key={img.imageId}
                                                className="relative group aspect-square rounded-lg overflow-hidden border border-borderColor bg-primary"
                                            >
                                                <img
                                                    src={img.imageUrl}
                                                    alt="product"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                                {img.isThumbnail && (
                                                    <span className="absolute bottom-1 left-1 right-1 text-center bg-[#c2a45a] text-white dark:text-black text-[10px] font-semibold py-0.5 px-1.5 rounded">
                                                        Ảnh đại diện
                                                    </span>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteExistingImage(img.imageId)}
                                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow cursor-pointer"
                                                    title="Xóa ảnh này"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* New Thumbnail Upload */}
                            <div>
                                <p className="text-xs font-medium text-textSecondary mb-1.5">
                                    {editingId ? "Thay ảnh đại diện mới" : "Ảnh đại diện (Thumbnail)"}
                                </p>
                                <label className="flex items-center gap-3 rounded-xl border border-dashed border-borderColor hover:border-[#c2a45a] bg-primary/60 hover:bg-[#c2a45a]/5 px-3.5 py-3 cursor-pointer transition">
                                    <div className="w-9 h-9 rounded-lg bg-[#c2a45a]/12 text-[#c2a45a] flex items-center justify-center shrink-0">
                                        <Upload className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-textPrimary">
                                            Chọn ảnh đại diện
                                        </p>
                                        <p className="text-[11px] text-textMuted truncate">
                                            PNG, JPG, WEBP (tự động tối ưu khi tải lên)
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={onThumbnailChange}
                                        className="hidden"
                                    />
                                </label>
                                {thumbnailPreview && (
                                    <div className="relative mt-2.5 rounded-xl overflow-hidden border border-borderColor bg-primary">
                                        <img
                                            src={thumbnailPreview}
                                            alt="thumbnail preview"
                                            className="w-full h-36 object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={onClearThumbnail}
                                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition cursor-pointer"
                                            title="Bỏ chọn ảnh đại diện"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* New Gallery Upload */}
                            <div>
                                <p className="text-xs font-medium text-textSecondary mb-1.5">
                                    {editingId ? "Thêm ảnh phụ mới" : "Ảnh phụ (Gallery)"}
                                </p>
                                <label className="flex items-center gap-3 rounded-xl border border-dashed border-borderColor hover:border-[#c2a45a] bg-primary/60 hover:bg-[#c2a45a]/5 px-3.5 py-3 cursor-pointer transition">
                                    <div className="w-9 h-9 rounded-lg bg-tertiary text-textSecondary flex items-center justify-center shrink-0">
                                        <ImagePlus className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-textPrimary">
                                            Chọn nhiều ảnh phụ
                                        </p>
                                        <p className="text-[11px] text-textMuted truncate">
                                            Có thể chọn nhiều ảnh cùng lúc
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={onGalleryChange}
                                        className="hidden"
                                    />
                                </label>
                                {galleryPreviews.length > 0 && (
                                    <div className="grid grid-cols-3 gap-2.5 mt-2.5">
                                        {galleryPreviews.map((src, i) => (
                                            <div
                                                key={i}
                                                className="relative group aspect-square rounded-lg overflow-hidden border border-borderColor bg-primary"
                                            >
                                                <img
                                                    src={src}
                                                    alt={`gallery-${i}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => onRemoveNewGallery(i)}
                                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                                                    title="Gỡ ảnh này"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Full-Width Section: Variants */}
                    <div className="rounded-xl border border-borderColor bg-secondary/45 p-4 sm:p-5 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-borderColor/70">
                            <div className="flex items-center gap-2">
                                <Layers className="w-4 h-4 text-[#c2a45a]" />
                                <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary">
                                    Biến thể sản phẩm ({variants.length}) <span className="text-red-500">*</span>
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={onAddVariantRow}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#c2a45a]/50 bg-[#c2a45a]/10 text-[#c2a45a] hover:bg-[#c2a45a]/20 inline-flex items-center gap-1.5 transition cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Thêm biến thể</span>
                            </button>
                        </div>

                        {/* Column Headers (Desktop) */}
                        <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                            <span className="col-span-3">Mã SKU</span>
                            <span className="col-span-3">Kích thước (Size)</span>
                            <span className="col-span-2">Màu sắc</span>
                            <span className="col-span-3">Giá bán (VNĐ)</span>
                            <span className="col-span-1 text-center">Xóa</span>
                        </div>

                        <div className="space-y-2.5">
                            {variants.map((v, i) => (
                                <div
                                    key={v.variantId || `new-variant-${i}`}
                                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-borderColor bg-primary/70 p-3 sm:p-2.5"
                                >
                                    <div className="sm:col-span-3">
                                        <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                            Mã SKU
                                        </span>
                                        <input
                                            className="w-full rounded-lg border border-borderColor bg-primary px-3 py-2 text-xs font-mono text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a]"
                                            placeholder="VD: L6037SLB-BR"
                                            value={v.sku}
                                            onChange={(e) => onUpdateVariant(i, "sku", e.target.value)}
                                        />
                                    </div>

                                    <div className="sm:col-span-3">
                                        <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                            Kích thước
                                        </span>
                                        <input
                                            className="w-full rounded-lg border border-borderColor bg-primary px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a]"
                                            placeholder="VD: 54 - 17 - 140"
                                            value={v.size}
                                            onChange={(e) => onUpdateVariant(i, "size", e.target.value)}
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                            Màu sắc
                                        </span>
                                        <input
                                            className="w-full rounded-lg border border-borderColor bg-primary px-3 py-2 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a]"
                                            placeholder="VD: Nâu"
                                            value={v.color}
                                            onChange={(e) => onUpdateVariant(i, "color", e.target.value)}
                                        />
                                    </div>

                                    <div className="sm:col-span-3">
                                        <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                            Giá bán (VNĐ)
                                        </span>
                                        <div className="relative">
                                            <input
                                                className="w-full rounded-lg border border-borderColor bg-primary pl-3 pr-7 py-2 text-xs font-semibold text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a]"
                                                type="number"
                                                min="0"
                                                placeholder="0"
                                                value={v.price}
                                                onChange={(e) => onUpdateVariant(i, "price", e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "-" || e.key === "e") e.preventDefault();
                                                }}
                                            />
                                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                                ₫
                                            </span>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-1 flex justify-end sm:justify-center">
                                        <button
                                            type="button"
                                            onClick={() => onRemoveVariantRow(i)}
                                            className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-500/10 flex items-center justify-center transition cursor-pointer"
                                            title="Xóa biến thể"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sticky Footer */}
                <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-borderColor bg-secondary/70 flex items-center justify-between gap-3">
                    <span className="hidden sm:inline text-xs text-textMuted">
                        <span className="text-red-500">*</span> Các trường thông tin bắt buộc
                    </span>
                    <div className="flex items-center gap-2.5 ml-auto">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="px-4 py-2.5 rounded-lg border border-borderColor bg-primary text-sm font-medium text-textSecondary hover:text-textPrimary hover:bg-tertiary transition cursor-pointer disabled:opacity-50"
                        >
                            Hủy
                        </button>
                        <button
                            type="button"
                            onClick={onSubmit}
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-lg bg-[#c2a45a] hover:bg-accentHover text-white dark:text-black text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60"
                        >
                            {submitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            <span>
                                {submitting ? "Đang lưu..." : editingId ? "Cập nhật sản phẩm" : "Lưu sản phẩm"}
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
