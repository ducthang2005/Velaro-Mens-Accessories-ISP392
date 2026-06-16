import React, { useState, useEffect } from 'react';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';
import { brandService } from '../../services/brandService'; // Import Service
import { toast } from 'react-toastify'; // Dùng thư viện Toast thay cho alert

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
            toast.error("MSG01: Không thể tải danh sách thương hiệu");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveBrand = async ({ form, logoFile, existingLogoUrl }) => {
        setIsSubmitting(true);
        try {
            let finalLogoUrl = existingLogoUrl;

            // 1. Upload ảnh nếu có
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

            // 2. Gọi service Update/Create
            if (editingBrand) {
                const response = await brandService.updateBrand(editingBrand.brandId, payload);
                setBrands(brands.map(b => b.brandId === editingBrand.brandId ? response.data : b));
            } else {
                const response = await brandService.createBrand(payload);
                setBrands([...brands, response.data]);
            }

            toast.success("MSG19: Saved successfully"); // Dùng MSG19 chuẩn dự án
            setIsModalOpen(false);
            setEditingBrand(null);
        } catch (error) {
            toast.error("Có lỗi xảy ra khi lưu!");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteBrand = async (brandId) => {
        if(!window.confirm("Bạn có chắc chắn muốn ẩn thương hiệu này?")) return;
        try {
            await brandService.deleteBrand(brandId);
            setBrands(brands.filter(b => b.brandId !== brandId));
            toast.success("MSG20: Deleted successfully"); // Dùng MSG20
        } catch(error) {
            toast.error("Xóa thất bại!");
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* ... Phần UI giữ nguyên của bạn ... */}
        </div>
    );
};

export default BrandListPage;