import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BrandTable from '../../components/manager/BrandTable';
import CreateBrandModal from '../../components/manager/CreateBrandModal';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

const BrandListPage = () => {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // States phục vụ cho chức năng Create (Thêm mới)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchBrands();
    }, []);

    // 1. Logic Lấy danh sách (READ)
    const fetchBrands = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}`);
            setBrands(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Lỗi khi tải danh sách Brand:", error);
            setLoading(false);
        }
    };

    // 2. Logic Thêm mới (CREATE)
    const handleCreateBrand = async (newBrandData) => {
        setIsSubmitting(true);
        try {
            // Gọi API phương thức POST để lưu vào Backend
            const response = await axios.post(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}`, newBrandData);
            
            // Cập nhật lại danh sách bảng ngay lập tức (thêm cục data mới vào mảng cũ)
            setBrands([...brands, response.data]);
            
            // Đóng modal và reset trạng thái
            setIsModalOpen(false);
            setIsSubmitting(false);
            alert("Thêm thương hiệu thành công!");
        } catch (error) {
            console.error("Lỗi khi thêm mới Brand:", error);
            setIsSubmitting(false);
            alert("Có lỗi xảy ra khi thêm thương hiệu!");
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Quản lý Thương Hiệu</h1>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
                >
                    + Thêm Thương Hiệu
                </button>
            </div>
            
            {loading ? (
                <div className="flex justify-center p-10"><p>Đang tải dữ liệu...</p></div>
            ) : (
                <BrandTable brands={brands} /> 
            )}

            {/* Gọi UI Modal ra và truyền các logic xử lý vào làm props */}
            <CreateBrandModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleCreateBrand}
                isSubmitting={isSubmitting}
            />
        </div>
    );
};

export default BrandListPage;