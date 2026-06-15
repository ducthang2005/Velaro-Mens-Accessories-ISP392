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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">{initialData ? "Chỉnh Sửa Thương Hiệu" : "Thêm Thương Hiệu Mới"}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-xl font-bold">&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tên Thương Hiệu *</label>
                        <input 
                            type="text" required
                            className="w-full border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            value={form.brandName} 
                            onChange={e => setForm({ ...form, brandName: e.target.value })}
                            placeholder="VD: Louis Vuitton"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Logo Thương Hiệu (Upload từ máy)</label>
                        <input 
                            type="file" accept="image/*"
                            onChange={handleFileChange}
                            className="w-full border rounded px-3 py-2 text-sm text-gray-600 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                        {/* Khung xem trước ảnh */}
                        {previewLogo && (
                            <div className="mt-3 flex justify-center">
                                <img src={previewLogo} alt="Preview" className="w-24 h-24 object-contain border border-gray-200 rounded-lg shadow-sm" />
                            </div>
                        )}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                        <textarea 
                            rows="3"
                            className="w-full border rounded px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            value={form.description} 
                            onChange={e => setForm({ ...form, description: e.target.value })}
                            placeholder="Mô tả ngắn gọn về thương hiệu..."
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 font-medium">Hủy</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium disabled:opacity-50">
                            {isSubmitting ? 'Đang lưu...' : (initialData ? 'Cập nhật' : 'Lưu Thương Hiệu')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}