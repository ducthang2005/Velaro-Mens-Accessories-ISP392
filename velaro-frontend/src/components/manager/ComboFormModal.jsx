import Select from "react-select";
import { ImagePlus, Layers, Loader2, PackagePlus, Plus, Save, Sparkles, Trash2, Upload, X } from "lucide-react";
import ManagerModalShell, {
    MANAGER_CANCEL_BTN_CLASS,
    MANAGER_CARD_CLASS,
    MANAGER_INPUT_CLASS,
    MANAGER_LABEL_CLASS,
    MANAGER_PRIMARY_BTN_CLASS,
} from "./ManagerModalShell";

const REACT_SELECT_STYLES = {
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    control: (base, state) => ({
        ...base,
        minHeight: "40px",
        backgroundColor: "var(--bg-primary)",
        borderColor: state.isFocused ? "#c2a45a" : "var(--border-color)",
        boxShadow: state.isFocused ? "0 0 0 2px rgba(194, 164, 90, 0.2)" : "none",
        borderRadius: "0.5rem",
        fontSize: "0.875rem",
        "&:hover": {
            borderColor: state.isFocused ? "#c2a45a" : "var(--border-hover)",
        },
    }),
    singleValue: (base) => ({
        ...base,
        color: "var(--text-primary)",
    }),
    input: (base) => ({
        ...base,
        color: "var(--text-primary)",
    }),
    placeholder: (base) => ({
        ...base,
        color: "var(--text-muted)",
    }),
    menu: (base) => ({
        ...base,
        backgroundColor: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "0.75rem",
        overflow: "hidden",
        boxShadow: "0 16px 32px rgba(0, 0, 0, 0.28)",
    }),
    menuList: (base) => ({
        ...base,
        maxHeight: "240px",
        padding: "4px",
    }),
    option: (base, state) => ({
        ...base,
        borderRadius: "0.5rem",
        padding: "8px 12px",
        fontSize: "0.8125rem",
        backgroundColor: state.isSelected
            ? "#c2a45a"
            : state.isFocused
                ? "rgba(194, 164, 90, 0.16)"
                : "transparent",
        color: state.isSelected ? "#ffffff" : "var(--text-primary)",
        cursor: "pointer",
    }),
    clearIndicator: (base) => ({
        ...base,
        color: "var(--text-muted)",
        "&:hover": { color: "var(--text-primary)" },
    }),
    dropdownIndicator: (base) => ({
        ...base,
        color: "var(--text-muted)",
        "&:hover": { color: "var(--text-primary)" },
    }),
    indicatorSeparator: (base) => ({
        ...base,
        backgroundColor: "var(--border-color)",
    }),
    noOptionsMessage: (base) => ({
        ...base,
        color: "var(--text-muted)",
        fontSize: "0.8125rem",
    }),
};

export default function ComboFormModal({
    isOpen,
    editItem,
    form,
    setForm,
    formError,
    thumbnailPreview,
    existingGalleryImages,
    galleryPreviews,
    comboItems,
    productOptions,
    submitting,
    onClose,
    onSubmit,
    onThumbnailChange,
    onClearThumbnail,
    onGalleryChange,
    onRemoveExistingGallery,
    onRemoveNewGallery,
    onAddComboItemRow,
    onRemoveComboItemRow,
    onUpdateComboItem,
}) {
    const price = Number(form.price) || 0;
    const originalPrice = Number(form.originalPrice) || 0;
    const discountAmount = originalPrice > price && price > 0 ? originalPrice - price : 0;
    const discountPercent =
        discountAmount > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0;
    const totalGalleryCount = existingGalleryImages.length + galleryPreviews.length;

    const footer = (
        <>
            <span className="hidden sm:inline text-xs text-textMuted">
                <span className="text-red-500">*</span> Các trường thông tin bắt buộc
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
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className={MANAGER_PRIMARY_BTN_CLASS}
                >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>
                        {submitting ? "Đang lưu..." : editItem ? "Cập nhật Combo" : "Lưu Combo"}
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
            maxWidthClass="max-w-4xl"
            icon={<Layers className="w-5 h-5" />}
            title={editItem ? "Chỉnh sửa Combo / Bộ sưu tập" : "Thêm Combo mới"}
            subtitle={
                editItem
                    ? `Mã Combo #${editItem.comboId} · Cập nhật giá ưu đãi, hình ảnh và sản phẩm đi kèm`
                    : "Tạo bộ sản phẩm phối sẵn với giá ưu đãi và thư viện hình ảnh"
            }
            error={formError}
            footer={footer}
        >
            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left Column: Basic Info & Pricing */}
                <div className={`lg:col-span-7 ${MANAGER_CARD_CLASS}`}>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary pb-2.5 border-b border-borderColor/70">
                        Thông tin & Giá bán
                    </h3>

                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            Tên Combo <span className="text-red-500">*</span>
                        </label>
                        <input
                            className={MANAGER_INPUT_CLASS}
                            value={form.comboName}
                            onChange={(e) => setForm((prev) => ({ ...prev, comboName: e.target.value }))}
                            placeholder="VD: Velaro Essential Set"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                            <label className={MANAGER_LABEL_CLASS}>
                                Giá ưu đãi (VNĐ) <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min="0"
                                    className={`${MANAGER_INPUT_CLASS} pr-8 font-semibold`}
                                    value={form.price}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, price: Number(e.target.value) }))
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "-" || e.key === "e") e.preventDefault();
                                    }}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                    ₫
                                </span>
                            </div>
                        </div>

                        <div>
                            <label className={MANAGER_LABEL_CLASS}>Giá gốc (VNĐ)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min="0"
                                    className={`${MANAGER_INPUT_CLASS} pr-8`}
                                    value={form.originalPrice}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            originalPrice: Number(e.target.value),
                                        }))
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "-" || e.key === "e") e.preventDefault();
                                    }}
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-textMuted pointer-events-none">
                                    ₫
                                </span>
                            </div>
                        </div>
                    </div>

                    {discountAmount > 0 && (
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                                <Sparkles className="w-3.5 h-3.5" />
                                Mức tiết kiệm hiển thị cho khách
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                -{discountPercent}% ({discountAmount.toLocaleString("vi-VN")}₫)
                            </span>
                        </div>
                    )}

                    {/* Segmented Status */}
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Trạng thái hiển thị</label>
                        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-primary border border-borderColor">
                            {[
                                { value: "active", label: "Đang kích hoạt" },
                                { value: "inactive", label: "Đã ẩn" },
                            ].map((opt) => {
                                const selected = form.status === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setForm((prev) => ({ ...prev, status: opt.value }))}
                                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                            selected
                                                ? opt.value === "active"
                                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                                    : "bg-tertiary text-textPrimary border border-borderHover"
                                                : "text-textSecondary hover:text-textPrimary border border-transparent"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                                Mô tả chi tiết
                            </label>
                            <span className="text-[11px] text-textMuted">
                                {form.description?.length || 0} ký tự
                            </span>
                        </div>
                        <textarea
                            className={`${MANAGER_INPUT_CLASS} resize-y min-h-[108px]`}
                            rows={4}
                            value={form.description}
                            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="Mô tả phong cách phối đồ, điểm nổi bật của bộ sưu tập..."
                        />
                    </div>
                </div>

                {/* Right Column: Images */}
                <div className={`lg:col-span-5 ${MANAGER_CARD_CLASS}`}>
                    <div className="flex items-center justify-between pb-2.5 border-b border-borderColor/70">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary">
                            Hình ảnh Combo
                        </h3>
                        <span className="text-[11px] font-medium text-textMuted">
                            {totalGalleryCount} ảnh phụ
                        </span>
                    </div>

                    {/* Thumbnail Uploader */}
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>
                            {editItem ? "Ảnh đại diện (Thumbnail)" : "Ảnh đại diện Combo"}
                        </label>
                        {thumbnailPreview ? (
                            <div className="relative rounded-xl overflow-hidden border border-borderColor bg-primary group">
                                <img
                                    src={thumbnailPreview}
                                    alt="Thumbnail preview"
                                    className="w-full h-40 object-cover"
                                />
                                <span className="absolute top-2 left-2 rounded-md bg-[#c2a45a] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                                    Ảnh chính
                                </span>
                                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                                    <label className="px-2.5 py-1 rounded-lg bg-black/65 hover:bg-black/80 text-white text-[11px] font-medium cursor-pointer transition">
                                        Đổi ảnh
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={onThumbnailChange}
                                            className="sr-only"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={onClearThumbnail}
                                        title="Gỡ ảnh đại diện"
                                        className="w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow transition cursor-pointer"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-borderColor hover:border-[#c2a45a] bg-primary/60 hover:bg-[#c2a45a]/5 px-4 py-6 text-center cursor-pointer transition">
                                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-[#c2a45a]">
                                    <Upload className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-textPrimary">
                                        Chọn ảnh đại diện cho Combo
                                    </p>
                                    <p className="text-[11px] text-textMuted mt-0.5">
                                        PNG, JPG, WEBP · Tỷ lệ ngang hoặc vuông
                                    </p>
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={onThumbnailChange}
                                    className="sr-only"
                                />
                            </label>
                        )}
                    </div>

                    {/* Gallery Uploader */}
                    <div>
                        <label className={MANAGER_LABEL_CLASS}>Ảnh phụ (Gallery)</label>
                        <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-borderColor hover:border-[#c2a45a] bg-primary/60 hover:bg-[#c2a45a]/5 px-3 py-3 text-xs font-medium text-textSecondary hover:text-textPrimary cursor-pointer transition">
                            <ImagePlus className="w-4 h-4 text-[#c2a45a]" />
                            <span>Thêm ảnh vào bộ sưu tập</span>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={onGalleryChange}
                                className="sr-only"
                            />
                        </label>

                        {totalGalleryCount > 0 ? (
                            <div className="grid grid-cols-3 gap-2.5 mt-3">
                                {existingGalleryImages.map((img) => (
                                    <div
                                        key={img.imageId}
                                        className="relative aspect-square rounded-lg overflow-hidden border border-borderColor bg-primary group"
                                    >
                                        <img
                                            src={img.imageUrl}
                                            alt="Combo gallery"
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => onRemoveExistingGallery(img.imageId)}
                                            title="Xóa ảnh này"
                                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer shadow"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}

                                {galleryPreviews.map((preview, idx) => (
                                    <div
                                        key={`new-gallery-${idx}`}
                                        className="relative aspect-square rounded-lg overflow-hidden border border-[#c2a45a]/50 bg-primary group"
                                    >
                                        <img
                                            src={preview}
                                            alt={`Preview ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                            Mới
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => onRemoveNewGallery(idx)}
                                            title="Gỡ ảnh vừa chọn"
                                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer shadow"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-textMuted text-center py-4 rounded-xl border border-dashed border-borderColor/60 mt-3">
                                Chưa có ảnh phụ nào trong bộ sưu tập
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Full-Width Combo Products Section */}
            <div className={MANAGER_CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-borderColor/70">
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-textPrimary flex items-center gap-2">
                            <PackagePlus className="w-4 h-4 text-[#c2a45a]" />
                            Sản phẩm trong Combo <span className="text-red-500">*</span>
                        </h3>
                        <p className="text-xs text-textMuted mt-0.5">
                            Tìm kiếm và chọn các sản phẩm đi kèm cùng số lượng tương ứng
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onAddComboItemRow}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#c2a45a]/50 bg-[#c2a45a]/10 hover:bg-[#c2a45a]/20 px-3 py-1.5 text-xs font-semibold text-[#a77d45] dark:text-[#cca43b] transition cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Thêm sản phẩm
                    </button>
                </div>

                {/* Desktop Table Header */}
                <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-textMuted">
                    <span className="sm:col-span-9">Sản phẩm</span>
                    <span className="sm:col-span-2">Số lượng</span>
                    <span className="sm:col-span-1 text-center">Xóa</span>
                </div>

                <div className="space-y-2.5">
                    {comboItems.map((item, i) => (
                        <div
                            key={i}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-borderColor bg-primary/70 p-2.5"
                        >
                            <div className="sm:col-span-9">
                                <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                    Sản phẩm
                                </span>
                                <Select
                                    options={productOptions}
                                    value={productOptions.find((opt) => opt.value === item.productId) || null}
                                    onChange={(selected) =>
                                        onUpdateComboItem(i, "productId", selected ? selected.value : "")
                                    }
                                    placeholder="-- Tìm hoặc chọn sản phẩm --"
                                    noOptionsMessage={() => "Không tìm thấy sản phẩm phù hợp"}
                                    isSearchable
                                    isClearable
                                    menuPortalTarget={document.body}
                                    styles={REACT_SELECT_STYLES}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <span className="sm:hidden block text-[11px] font-medium text-textSecondary mb-1">
                                    Số lượng
                                </span>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="SL"
                                    value={item.quantity}
                                    onChange={(e) => onUpdateComboItem(i, "quantity", e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "-" || e.key === "e") e.preventDefault();
                                    }}
                                    className="w-full h-[40px] rounded-lg border border-borderColor bg-primary px-3 text-sm font-semibold text-center text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-[#c2a45a]"
                                />
                            </div>

                            <div className="sm:col-span-1 flex justify-end sm:justify-center">
                                <button
                                    type="button"
                                    onClick={() => onRemoveComboItemRow(i)}
                                    title="Xóa sản phẩm khỏi combo"
                                    className="w-9 h-9 rounded-lg text-red-500 hover:bg-red-500/10 flex items-center justify-center transition cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </ManagerModalShell>
    );
}
