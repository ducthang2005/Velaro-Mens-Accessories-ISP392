import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import BrandTable from '../../components/manager/BrandTable';
import BrandModal from '../../components/manager/BrandModal';
import brandService from "../../services/brandService";
import { TablePageSkeleton } from "../../components/common/VelaroLoader";
import ManagerPagination from "../../components/manager/ManagerPagination";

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

    const currentBrands = filteredBrands.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const rowHeightClass = "h-[44px] min-h-[44px]";
    return (
        <div className="p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">Quản lý Thương Hiệu</h1>
                    <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
                        Tổng số: <span className="text-textPrimary font-semibold">{filteredBrands.length}</span> thương hiệu
                    </span>
                </div>
                <button
                    onClick={() => { setEditingBrand(null); setIsModalOpen(true); }}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                >
                    + Thêm thương hiệu
                </button>
            </div>

            <div className="mb-4">
                <div className="relative w-full sm:max-w-sm">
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
                        className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
                    />

                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary text-xs cursor-pointer"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            <BrandTable
                brands={currentBrands}
                onEdit={(brand) => { setEditingBrand(brand); setIsModalOpen(true); }}
                onDelete={handleDeleteBrand}
            />

            <ManagerPagination
                currentPage={currentPage}
                totalItems={filteredBrands.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                itemLabel="thương hiệu"
            />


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