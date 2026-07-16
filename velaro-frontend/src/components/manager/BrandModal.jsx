import React, { useState, useEffect } from 'react';

export default function BrandModal({ isOpen, onClose, onSubmit, initialData, isSubmitting }) {
    const [form, setForm] = useState({ brandName: '', description: '' });
    const [logoFile, setLogoFile] = useState(null);
    const [previewLogo, setPreviewLogo] = useState(null);

    // Điền dữ liệu khi mở Form
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setForm({
                    brandName: initialData.brandName || '',
                    description: initialData.description || ''
                });
                // Hiện sẵn ảnh logo cũ (nếu có)
                setPreviewLogo(initialData.logoUrl || null);
            } else {
                setForm({ brandName: '', description: '' });
                setPreviewLogo(null);
            }
            setLogoFile(null);
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    // Xử lý khi người dùng chọn ảnh từ máy tính
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file);
            setPreviewLogo(URL.createObjectURL(file)); // Tạo link tạm để xem trước ảnh
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Gửi toàn bộ form, file ảnh và data cũ lên Page xử lý
        onSubmit({ form, logoFile, existingLogoUrl: initialData?.logoUrl });
    };

    return (
        <div className="fixed inset-0 bg-primary/80 flex items-center justify-center z-50">
            <div className="bg-secondary border border-borderColor rounded-xl shadow-2xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-textPrimary">{initialData ? "Chỉnh Sửa Thương Hiệu" : "Thêm Thương Hiệu Mới"}</h2>
                    <button onClick={onClose} className="text-textMuted hover:text-textPrimary transition-colors text-2xl font-light">&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-5">
                        <label className="block text-sm font-medium text-textSecondary mb-2">Tên Thương Hiệu *</label>
                        <input 
                            type="text" required
                            className="w-full bg-transparent border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-gray-500 transition-colors"
                            value={form.brandName} 
                            onChange={e => setForm({ ...form, brandName: e.target.value })}
                            placeholder="VD: Louis Vuitton"
                        />
                    </div>

                    <div className="mb-5">
                        <label className="block text-sm font-medium text-textSecondary mb-2">Logo Thương Hiệu (Upload từ máy)</label>
                        <input 
                            type="file" accept="image/*"
                            onChange={handleFileChange}
                            className="w-full bg-transparent border border-borderColor rounded-lg px-4 py-2.5 text-sm text-textSecondary file:mr-4 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:bg-tertiary file:text-textSecondary hover:file:bg-gray-700 file:cursor-pointer cursor-pointer outline-none focus:border-gray-500 transition-colors"
                        />
                        {/* Khung xem trước ảnh */}
                        {previewLogo && (
                            <div className="mt-4 flex justify-center">
                                <div className="bg-tertiary rounded-lg p-2 border border-borderColor">
                                    <img src={previewLogo} alt="Preview" className="w-24 h-24 object-contain" />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-textSecondary mb-2">Mô tả</label>
                        <textarea 
                            rows="3"
                            className="w-full bg-transparent border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-gray-500 transition-colors"
                            value={form.description} 
                            onChange={e => setForm({ ...form, description: e.target.value })}
                            placeholder="Mô tả ngắn gọn về thương hiệu..."
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-transparent border border-borderColor text-textSecondary rounded-lg hover:bg-tertiary hover:text-textPrimary transition-colors font-medium">Hủy</button>
                        <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 bg-textPrimary text-primary rounded-lg hover:opacity-80 transition-colors font-medium disabled:opacity-50">
                            {isSubmitting ? 'Đang lưu...' : (initialData ? 'Cập nhật' : 'Lưu Thương Hiệu')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}