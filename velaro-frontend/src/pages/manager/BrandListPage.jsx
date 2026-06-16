import React, { useState, useEffect } from 'react';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';
import { brandService } from '../../services/brandService'; 

const BrandListPage = () => {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            setLoading(true);
            const response = await brandService.getAllBrands();
            setBrands(response.data);
        } catch (error) {
            alert("Không thể tải danh sách thương hiệu");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveBrand = async ({ form, logoFile, existingLogoUrl }) => {
        setIsSubmitting(true);
        try {
            let finalLogoUrl = existingLogoUrl;

            // 1. Upload ảnh nếu người dùng chọn file mới
            if (logoFile) {
                const formData = new FormData();
                formData.append("file", logoFile);
                const uploadRes = await brandService.uploadLogo(formData);
                finalLogoUrl = uploadRes.data.url; 
            }

            const payload = {
                brandName: form.brandName,
                description: form.description,
                logoUrl: finalLogoUrl 
            };

            // 2. Gọi API thông qua Service Layer (Đảm bảo có đính kèm JWT Token)
            if (editingBrand) {
                const response = await brandService.updateBrand(editingBrand.brandId, payload);
                setBrands(brands.map(b => b.brandId === editingBrand.brandId ? response.data : b));
            } else {
                const response = await brandService.createBrand(payload);
                setBrands([...brands, response.data]);
            }

            // 3. Thông báo thành công và đóng Modal 
            alert("Saved successfully"); 
            setIsModalOpen(false);
            setEditingBrand(null);
        } catch (error) {
            alert("Có lỗi xảy ra khi lưu!");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteBrand = async (brandId) => {
        if (!window.confirm("Bạn có chắc chắn muốn ẩn thương hiệu này?")) return;
        try {
            await brandService.deleteBrand(brandId);
            setBrands(brands.filter(b => b.brandId !== brandId));
            alert("Deleted successfully"); 
        } catch (error) {
            alert("Xóa thất bại!");
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Quản lý Thương Hiệu</h1>
                <button 
                    onClick={() => { setEditingBrand(null); setIsModalOpen(true); }}
                    className="bg-blue-600 text-white px-4 py-2 rounded shadow-md hover:bg-blue-700 font-medium"
                >
                    + Thêm Thương Hiệu
                </button>
            </div>
            
            {loading ? (
                <p>Đang tải dữ liệu...</p>
            ) : (
                <BrandTable 
                    brands={brands} 
                    onEdit={(brand) => { setEditingBrand(brand); setIsModalOpen(true); }} 
                    onDelete={handleDeleteBrand} 
                />
            )}

            <BrandModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSaveBrand}
                initialData={editingBrand}
                isSubmitting={isSubmitting}
            />
        </div>
    );
};

export default BrandListPage;