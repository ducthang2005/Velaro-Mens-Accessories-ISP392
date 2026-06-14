import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BrandTable from '../../components/manager/BrandTable';
import CreateBrandModal from '../../components/manager/CreateBrandModal';
import EditBrandModal from '../../components/manager/EditBrandModal';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';

const BrandListPage = () => {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // States cho Modal Create
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // States cho Modal Edit
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);

    useEffect(() => {
        fetchBrands();
    }, []);

    // 1. READ
    const fetchBrands = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}`);
            setBrands(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Lỗi tải danh sách Brand:", error);
            setLoading(false);
        }
    };

    // 2. CREATE
    const handleCreateBrand = async (newBrandData) => {
        setIsSubmitting(true);
        try {
            const response = await axios.post(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}`, newBrandData);
            setBrands([...brands, response.data]);
            setIsCreateModalOpen(false);
            alert("Thêm thương hiệu thành công!");
        } catch (error) {
            alert("Có lỗi xảy ra khi thêm!");
        } finally {
            setIsSubmitting(false);
        }
    };

    // 3. Mở form UPDATE
    const openEditModal = (brand) => {
        setEditingBrand(brand);
        setIsEditModalOpen(true);
    };

    // 4. Submit UPDATE
    const handleUpdateBrand = async (brandId, updatedData) => {
        setIsSubmitting(true);
        try {
            const response = await axios.put(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}/${brandId}`, updatedData);
            // Cập nhật lại UI bảng
            setBrands(brands.map(b => b.brandId === brandId ? response.data : b));
            setIsEditModalOpen(false);
            alert("Cập nhật thành công!");
        } catch (error) {
            alert("Lỗi cập nhật!");
        } finally {
            setIsSubmitting(false);
        }
    };

    // 5. DELETE
    const handleDeleteBrand = async (brandId) => {
        const confirmDelete = window.confirm("Bạn có chắc chắn muốn xóa thương hiệu này không?");
        if (!confirmDelete) return;

        try {
            await axios.delete(`http://localhost:8080/api${API_ENDPOINTS.BRANDS}/${brandId}`);
            // Xóa khỏi UI
            setBrands(brands.filter(b => b.brandId !== brandId));
            alert("Đã xóa thương hiệu!");
        } catch (error) {
            if (error.response && error.response.data && error.response.data.error) {
                alert(error.response.data.error); // Hiển thị lỗi khóa ngoại nếu có
            } else {
                alert("Lỗi khi xóa thương hiệu!");
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Quản lý Thương Hiệu</h1>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
                >
                    + Thêm Thương Hiệu
                </button>
            </div>
            
            {loading ? (
                <div className="flex justify-center p-10"><p>Đang tải dữ liệu...</p></div>
            ) : (
                <BrandTable 
                    brands={brands} 
                    onEdit={openEditModal} 
                    onDelete={handleDeleteBrand} 
                /> 
            )}

            <CreateBrandModal 
                isOpen={isCreateModalOpen} 
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateBrand}
                isSubmitting={isSubmitting}
            />

            <EditBrandModal 
                isOpen={isEditModalOpen} 
                onClose={() => setIsEditModalOpen(false)}
                onSubmit={handleUpdateBrand}
                isSubmitting={isSubmitting}
                brandData={editingBrand}
            />
        </div>
    );
};

export default BrandListPage;