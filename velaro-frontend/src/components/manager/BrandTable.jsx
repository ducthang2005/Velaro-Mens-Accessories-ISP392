import React from 'react';

const BrandTable = ({ brands }) => {
    return (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="min-w-full table-auto">
                <thead className="bg-gray-200">
                    <tr>
                        <th className="px-4 py-2 text-left">ID</th>
                        <th className="px-4 py-2 text-left">Logo</th>
                        <th className="px-4 py-2 text-left">Tên Thương Hiệu</th>
                        <th className="px-4 py-2 text-left">Mô tả</th>
                        <th className="px-4 py-2 text-center">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {brands.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-4 text-gray-500">Chưa có thương hiệu nào</td></tr>
                    ) : (
                        brands.map((brand) => (
                            <tr key={brand.brandId} className="border-t hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-2">{brand.brandId}</td>
                                <td className="px-4 py-2">
                                    <img 
                                        src={brand.logoUrl || "https://via.placeholder.com/50"} 
                                        alt={brand.brandName} 
                                        className="w-10 h-10 rounded-full object-cover border border-gray-300" 
                                    />
                                </td>
                                {/* Sử dụng đúng biến brandName từ Backend truyền xuống */}
                                <td className="px-4 py-2 font-bold text-gray-800">{brand.brandName}</td>
                                <td className="px-4 py-2 text-gray-600 truncate max-w-xs" title={brand.description}>
                                    {brand.description}
                                </td>
                                <td className="px-4 py-2 text-center">
                                    <button className="text-blue-500 hover:text-blue-700 font-medium hover:underline mr-3 transition-colors">
                                        Sửa
                                    </button>
                                    <button className="text-red-500 hover:text-red-700 font-medium hover:underline transition-colors">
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