import React, { useState, useEffect } from 'react';
import inventoryService from '../../services/inventoryService';
import { Package, Search, Plus, Minus, X } from 'lucide-react';
import { toast } from 'react-toastify';

export default function InventoryPage() {
  const [inventories, setInventories] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');

  const fetchInventories = async () => {
    try {
      setIsLoading(true);
      const data = await inventoryService.getAllInventories();
      setInventories(data);
      setFiltered(data);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách kho');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventories();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const result = inventories.filter(inv => 
      inv.productName?.toLowerCase().includes(term) ||
      inv.variantSku?.toLowerCase().includes(term)
    );
    setFiltered(result);
    setCurrentPage(1);
  }, [searchTerm, inventories]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentInventories = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleOpenAdjust = (inv, type = 'add') => {
    setSelectedVariant(inv);
    setAdjustAmount(type === 'subtract' ? '-' : '');
    setIsModalOpen(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustAmount || isNaN(adjustAmount) || Number(adjustAmount) === 0) {
      toast.error('Vui lòng nhập số lượng hợp lệ');
      return;
    }

    const amountNum = Number(adjustAmount);
    if (selectedVariant.quantity + amountNum < 0) {
      toast.error('Lỗi: Số lượng tồn kho không được nhỏ hơn 0');
      return;
    }

    try {
      await inventoryService.adjustStock(
        selectedVariant.variantId,
        amountNum,
        ""
      );
      toast.success('Cập nhật kho thành công');
      setIsModalOpen(false);
      fetchInventories();
    } catch (error) {
      toast.error(error.response?.data || 'Lỗi khi cập nhật kho');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-serif text-white flex items-center">
            <Package className="mr-3" /> Quản lý Kho
          </h1>
          <p className="text-gray-400 mt-2 text-sm tracking-wide">
            Theo dõi và nhập xuất tồn kho sản phẩm.
          </p>
        </div>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm theo tên SP hoặc SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-72 bg-[#1a1a1a] text-white px-4 py-2 pl-10 rounded-lg border border-gray-800 focus:outline-none focus:border-gray-500"
          />
          <Search size={18} className="absolute left-3 top-2.5 text-gray-500" />
        </div>
      </div>

      <div className="bg-[#0f0f0f] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-400">
            <thead className="bg-[#1a1a1a] text-gray-300 uppercase font-medium tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">Sản phẩm</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Phân loại</th>
                <th className="px-6 py-4 text-center">Tồn kho</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="text-center py-10">Đang tải...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-gray-500">Không tìm thấy dữ liệu kho.</td>
                </tr>
              ) : (
                currentInventories.map((inv) => (
                  <tr key={inv.inventoryId} className="border-b border-gray-800 hover:bg-[#151515] transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-200">
                      {inv.productName}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {inv.variantSku || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-gray-400">
                      {inv.variantColor} {inv.variantSize ? `- ${inv.variantSize}` : ''}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full font-bold ${inv.quantity > 10 ? 'bg-green-900/50 text-green-400' : inv.quantity > 0 ? 'bg-yellow-900/50 text-yellow-400' : 'bg-red-900/50 text-red-400'}`}>
                        {inv.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleOpenAdjust(inv, 'add')}
                          className="text-gray-400 hover:text-white bg-[#1a1a1a] p-2 rounded-lg transition-colors border border-gray-700 hover:border-gray-500"
                          title="Nhập kho"
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenAdjust(inv, 'subtract')}
                          className="text-gray-400 hover:text-white bg-[#1a1a1a] p-2 rounded-lg transition-colors border border-gray-700 hover:border-gray-500"
                          title="Xuất/Hủy kho"
                        >
                          <Minus size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-end p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Trang trước
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Trang sau
            </button>
          </div>
        </div>
      )}

      {/* Adjust Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0f0f0f] border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-semibold text-white mb-6">Cập nhật kho</h2>
            
            <div className="mb-4 bg-[#1a1a1a] p-3 rounded-lg border border-gray-800">
              <p className="text-sm text-gray-400">Sản phẩm: <span className="text-white font-medium">{selectedVariant?.productName}</span></p>
              <p className="text-sm text-gray-400">Phân loại: <span className="text-white font-medium">{selectedVariant?.variantColor} {selectedVariant?.variantSize}</span></p>
              <p className="text-sm text-gray-400">Tồn kho hiện tại: <span className="text-white font-bold">{selectedVariant?.quantity}</span></p>
            </div>

            <form onSubmit={handleAdjustSubmit}>
              <div className="mb-6">
                <label className="block text-gray-400 text-sm mb-2">Số lượng thay đổi (+ để nhập, - để xuất/hủy)</label>
                <input
                  type="number"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full bg-[#1a1a1a] text-white border border-gray-800 rounded-lg px-4 py-2 focus:outline-none focus:border-gray-500"
                  placeholder="Ví dụ: 10 hoặc -2"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-gray-400 hover:text-white transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-white text-black px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
