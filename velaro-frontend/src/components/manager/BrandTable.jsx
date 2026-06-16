import React from 'react';

const BrandTable = ({ brands, onEdit, onDelete }) => {
    return (
        <div className="overflow-x-auto rounded-xl border border-gray-800">
            <table className="w-full text-sm text-gray-300">
                <thead className="bg-[#111] text-gray-400 border-b border-gray-800">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium">ID</th>
                        <th className="px-4 py-3 text-left font-medium">Logo</th>
                        <th className="px-4 py-3 text-left font-medium">Tên Thương Hiệu</th>
                        <th className="px-4 py-3 text-left font-medium">Mô tả</th>
                        <th className="px-4 py-3 text-center font-medium">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {brands.length === 0 ? (
                        <tr><td colSpan="5" className="border px-3 py-2 text-center text-gray-500">Chưa có thương hiệu nào</td></tr>
                    ) : (
                        brands.map((brand) => (
                            <tr key={brand.brandId} className="hover:bg-[#1a1a1a] transition-colors border-b border-gray-800/50 last:border-0">
                                <td className="px-4 py-3">{brand.brandId}</td>
                                <td className="px-4 py-3">
                                    <img src={brand.logoUrl || "https://via.placeholder.com/50"} alt={brand.brandName} className="w-10 h-10 rounded-full object-cover border border-gray-600" />
                                </td>
                                <td className="px-4 py-3 font-medium text-white">{brand.brandName}</td>
                                <td className="px-4 py-3 text-gray-400 truncate max-w-xs" title={brand.description}>{brand.description}</td>
                                <td className="px-4 py-3 text-center">
                                    <button onClick={() => onEdit(brand)} className="text-blue-400 hover:text-blue-300 font-medium transition-colors mr-3">
                                        Sửa
                                    </button>
                                    <button onClick={() => onDelete(brand.brandId)} className="text-red-500 hover:text-red-400 font-medium transition-colors">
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