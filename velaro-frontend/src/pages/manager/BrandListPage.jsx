import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';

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
            const response = await axios.get(`http://localhost:8080/api/brands`);
            setBrands(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Lỗi tải danh sách Brand:", error);
            setLoading(false);
        }
    };

    // Hàm tổng hợp xử lý cả Create và Update
    const handleSaveBrand = async ({ form, logoFile, existingLogoUrl }) => {
        setIsSubmitting(true);
        try {
            let finalLogoUrl = existingLogoUrl; // Mặc định giữ lại link cũ nếu không up ảnh mới

            // 1. Nếu người dùng chọn file ảnh mới -> Gọi API upload ảnh lên Cloudflare R2
            if (logoFile) {
                const formData = new FormData();
                formData.append("file", logoFile);
                
                // API này ta sẽ viết thêm ở Backend
                const uploadRes = await axios.post(`http://localhost:8080/api/brands/upload-logo`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
                // Lấy URL thực tế do Backend trả về sau khi up lên Cloudflare
                finalLogoUrl = uploadRes.data.url; 
            }

            // 2. Gộp URL ảnh vào gói dữ liệu Brand để lưu
            const payload = {
                brandName: form.brandName,
                description: form.description,
                logoUrl: finalLogoUrl 
            };

            if (editingBrand) {
                // UPDATE
                const response = await axios.put(`http://localhost:8080/api/brands/${editingBrand.brandId}`, payload);
                setBrands(brands.map(b => b.brandId === editingBrand.brandId ? response.data : b));
                alert("Cập nhật thành công!");
            } else {
                // CREATE
                const response = await axios.post(`http://localhost:8080/api/brands`, payload);
                setBrands([...brands, response.data]);
                alert("Thêm thương hiệu thành công!");
            }

            setIsModalOpen(false);
            setEditingBrand(null);
        } catch (error) {
            alert("Có lỗi xảy ra khi lưu!");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteBrand = async (brandId) => {
       // ... (Giữ nguyên hàm xóa của bạn) ...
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
            
            {loading ? <p>Đang tải dữ liệu...</p> : <BrandTable brands={brands} onEdit={(brand) => { setEditingBrand(brand); setIsModalOpen(true); }} onDelete={handleDeleteBrand} />}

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