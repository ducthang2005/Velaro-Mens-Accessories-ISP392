import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';
import brandService from "../../services/brandService";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";

export default function BrandListPage() {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 7;
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchBrands();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const fetchBrands = async () => {
        try {
            setLoading(true);

            const brands = await brandService.getAll();
            setBrands(brands);
        } catch (error) {
            toast.error("Không thể tải danh sách thương hiệu");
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

            toast.success("Lưu thương hiệu thành công!");
            setIsModalOpen(false);
            setEditingBrand(null);
        } catch (error) {
            console.error(error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
            toast.error("Có lỗi xảy ra khi lưu: " + errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteBrand = async (brandId) => {
        if (!window.confirm("Bạn có chắc chắn muốn ẩn thương hiệu này?")) return;
        try {
            await brandService.deleteBrand(brandId);
            setBrands(brands.filter(b => b.brandId !== brandId));
            toast.success("Xóa thương hiệu thành công!");
        } catch (error) {
            toast.error("Xóa thất bại!");
        }
    };

    if (loading) return <TablePageSkeleton title="Quản lý Thương Hiệu" />;

    const filteredBrands = brands.filter((b) =>
        (b.brandName || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);
    const currentBrands = filteredBrands.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-textPrimary">Quản lý Thương Hiệu</h1>
                <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
                    Tổng số: <span className="text-textPrimary font-medium">{filteredBrands.length}</span> thương hiệu
                </div>
                <button
                    onClick={() => { setEditingBrand(null); setIsModalOpen(true); }}
                    className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
                >
                    + Thêm thương hiệu
                </button>
            </div>

            <div className="mb-4">
                <div className="relative max-w-sm">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z"
                        />
                    </svg>

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Tìm theo tên thương hiệu..."
                        className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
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