import React from 'react';

const BrandTable = ({ brands, onEdit, onDelete }) => {
    return (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="w-full border text-sm text-black bg-white">
                <thead className="bg-gray-200">
                    <tr>
                        <th className="border px-3 py-2 text-left">ID</th>
                        <th className="border px-3 py-2 text-left">Logo</th>
                        <th className="border px-3 py-2 text-left">Tên Thương Hiệu</th>
                        <th className="border px-3 py-2 text-left">Mô tả</th>
                        <th className="border px-3 py-2 text-center">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {brands.length === 0 ? (
                        <tr><td colSpan="5" className="border px-3 py-2 text-center text-gray-500">Chưa có thương hiệu nào</td></tr>
                    ) : (
                        brands.map((brand) => (
                            <tr key={brand.brandId} className="hover:bg-gray-50 transition-colors">
                                <td className="border px-3 py-2">{brand.brandId}</td>
                                <td className="border px-3 py-2">
                                    <img src={brand.logoUrl || "https://via.placeholder.com/50"} alt={brand.brandName} className="w-10 h-10 rounded-full object-cover border border-gray-300" />
                                </td>
                                <td className="border px-3 py-2 font-medium">{brand.brandName}</td>
                                <td className="border px-3 py-2 text-gray-600 truncate max-w-xs" title={brand.description}>{brand.description}</td>
                                <td className="border px-3 py-2 text-center">
                                    {/* Gọi hàm onEdit và onDelete truyền từ Page xuống */}
                                    <button onClick={() => onEdit(brand)} className="text-blue-500 hover:text-blue-700 font-medium hover:underline mr-3 transition-colors">
                                        Sửa
                                    </button>
                                    <button onClick={() => onDelete(brand.brandId)} className="text-red-500 hover:text-red-700 font-medium hover:underline transition-colors">
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default BrandTable;