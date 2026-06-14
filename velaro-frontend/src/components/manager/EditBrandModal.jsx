import React, { useState, useEffect } from 'react';

const EditBrandModal = ({ isOpen, onClose, onSubmit, isSubmitting, brandData }) => {
    const [formData, setFormData] = useState({ brandName: '', description: '', logoUrl: '' });

    // Khi có data truyền vào, fill dữ liệu lên form
    useEffect(() => {
        if (brandData) {
            setFormData({
                brandName: brandData.brandName || '',
                description: brandData.description || '',
                logoUrl: brandData.logoUrl || ''
            });
        }
    }, [brandData]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(brandData.brandId, formData); 
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Chỉnh Sửa Thương Hiệu</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-500 font-bold text-xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Tên Thương Hiệu *</label>
                        <input 
                            type="text" name="brandName" required
                            value={formData.brandName} onChange={handleChange}
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Đường dẫn Logo (URL)</label>
                        <input 
                            type="text" name="logoUrl"
                            value={formData.logoUrl} onChange={handleChange}
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">Mô tả</label>
                        <textarea 
                            name="description" rows="3"
                            value={formData.description} onChange={handleChange}
                            className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Hủy</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-green-400">
                            {isSubmitting ? 'Đang lưu...' : 'Cập nhật'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditBrandModal;