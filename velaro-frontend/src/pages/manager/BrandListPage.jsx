import React, { useState, useEffect } from 'react';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';
import brandService from "../../services/brandService";

export default function BrandListPage() {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            setLoading(true);

            const brands = await brandService.getAll();
            setBrands(brands);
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

            if (logoFile) {
                const formData = new FormData();
                formData.append("file", logoFile);

                const uploadResult = await brandService.uploadLogo(formData);
                finalLogoUrl = uploadResult.url;
            }

            const payload = {
                brandName: form.brandName,
                description: form.description,
                logoUrl: finalLogoUrl
            };

            if (editingBrand) {
                const updatedBrand = await brandService.update(
                    editingBrand.brandId,
                    payload
                );

                setBrands(
                    brands.map((b) =>
                        b.brandId === editingBrand.brandId ? updatedBrand : b
                    )
                );
            } else {
                const newBrand = await brandService.create(payload);
                setBrands([...brands, newBrand]);
            }

            alert("Lưu thương hiệu thành công!");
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
            alert("Xóa thương hiệu thành công!");
        } catch (error) {
            alert("Xóa thất bại!");
        }
    };

    if (loading) return <div className="p-6 text-textSecondary">Đang tải...</div>;

    const totalPages = Math.ceil(brands.length / itemsPerPage);
    const currentBrands = brands.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">Quản lý Thương Hiệu</h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{brands.length}</span> thương hiệu
                </div>
                <button
                    onClick={() => { setEditingBrand(null); setIsModalOpen(true); }}
                    className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
                >
                    + Thêm thương hiệu
                </button>
            </div>

            {/* Khung bao ngoài bảng với viền border-borderColor mỏng gọn */}
            <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
                <BrandTable
                    brands={currentBrands}
                    onEdit={(brand) => { setEditingBrand(brand); setIsModalOpen(true); }}
                    onDelete={handleDeleteBrand}
                />
            </div>

            <div className="flex justify-end p-4">
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang trước
                    </button>
                    <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Trang sau
                    </button>
                </div>
            </div>


            {/* Modal Form */}
            <BrandModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSaveBrand}
                initialData={editingBrand}
                isSubmitting={isSubmitting}
            />
        </div>
    );
}