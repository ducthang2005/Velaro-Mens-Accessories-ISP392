import React, { useState, useEffect } from 'react';
import inventoryService from '../../services/inventoryService';
import { Package, Search, Plus, Minus, X, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';

export default function InventoryPage({ isActive }) {
  const [inventories, setInventories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const rowHeightClass = "h-[44px] min-h-[44px]";

  const fetchInventories = async () => {
    try {
      setIsLoading(true);
      const data = await inventoryService.getAllInventories();
      setInventories(data);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách kho');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isActive !== false) {
      fetchInventories();
    }
  }, [isActive]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredInventories = inventories.filter((inv) => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) return true;

    return (
      (inv.productName || "")
        .toLowerCase()
        .includes(term) ||

      (inv.variantSku || "")
        .toLowerCase()
        .includes(term)
    );
  });

  const totalPages = Math.ceil(
    filteredInventories.length / ITEMS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentInventories = filteredInventories.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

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

  const handleBulkFillZeroStock = async () => {
    const zeroStockItems = inventories.filter(inv => inv.quantity === 0);
    if (zeroStockItems.length === 0) {
      toast.info('Không có sản phẩm nào hết hàng (tồn kho = 0)');
      return;
    }

    const confirm = window.confirm(`Thủ thuật: Bạn có chắc chắn muốn nạp nhanh +20 số lượng cho ${zeroStockItems.length} sản phẩm đang hết hàng không?`);
    if (!confirm) return;

    try {
      setIsLoading(true);
      await Promise.all(
        zeroStockItems.map(inv =>
          inventoryService.adjustStock(inv.variantId, 20, "Nạp nhanh +20")
        )
      );
      toast.success(`Đã nạp +20 số lượng cho ${zeroStockItems.length} sản phẩm thành công!`);
      fetchInventories();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi nạp nhanh hàng loạt');
      fetchInventories();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-textPrimary">
            Quản lý Kho
          </h1>
          <button
            onClick={fetchInventories}
            className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>

        <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
          Tổng số:{" "}
          <span className="text-textPrimary font-medium">
            {filteredInventories.length}
          </span>{" "}
          sản phẩm
        </div>

        <button
          onClick={handleBulkFillZeroStock}
          className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
        >
          ⚡ Nạp nhanh +20
        </button>
      </div>

      <div className="mb-4">
        <div className="relative max-w-sm">
          <input
            type="text"
            placeholder="Tìm theo tên SP hoặc SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
          />

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted"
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

      <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px] bg-secondary">
        <table className="w-full table-fixed text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-1/3 px-4 py-3 text-left font-medium">Sản phẩm</th>
              <th className="w-1/6 px-4 py-3 text-left font-medium">SKU</th>
              <th className="w-1/6 px-4 py-3 text-left font-medium">Phân loại</th>
              <th className="w-1/6 px-4 py-3 text-center font-medium">Tồn kho</th>
              <th className="w-1/6 px-4 py-3 text-center font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-textSecondary">Đang tải...</td>
              </tr>
            ) : filteredInventories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-textSecondary">Không tìm thấy dữ liệu kho.</td>
              </tr>
            ) : (
              currentInventories.map((inv) => (
                <tr key={inv.inventoryId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-3 py-1 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{inv.productName}</td>
                  <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>{inv.variantSku || 'N/A'}</td>
                  <td className={`px-3 py-1 align-middle text-textSecondary leading-none ${rowHeightClass}`}>{inv.variantColor} {inv.variantSize ? `- ${inv.variantSize}` : ''}</td>
                  <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <span className={`px-3 py-1 rounded-md font-bold ${inv.quantity > 10 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : inv.quantity > 0 ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                      {inv.quantity}
                    </span>
                  </td>
                  <td className={`px-3 py-1 align-middle text-center leading-none ${rowHeightClass}`}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleOpenAdjust(inv, 'add')}
                        className="p-1 text-green-400 hover:text-green-300 hover:bg-green-400/10 rounded transition-colors"
                        title="Nhập kho"
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenAdjust(inv, 'subtract')}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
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

      {/* Adjust Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-primary/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-black">Cập nhật kho</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-textMuted hover:text-red-500 text-2xl leading-none" title="Đóng">
                &times;
              </button>
            </div>

            <div className="mb-4 bg-gray-50 p-3 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-700">Sản phẩm: <span className="text-black font-medium">{selectedVariant?.productName}</span></p>
              <p className="text-sm text-gray-700">Phân loại: <span className="text-black font-medium">{selectedVariant?.variantColor} {selectedVariant?.variantSize}</span></p>
              <p className="text-sm text-gray-700">Tồn kho hiện tại: <span className="text-black font-bold">{selectedVariant?.quantity}</span></p>
            </div>

            <form onSubmit={handleAdjustSubmit}>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm mb-2">Số lượng thay đổi (+ để nhập, - để xuất/hủy)</label>
                <input
                  type="number"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  placeholder="Ví dụ: 10 hoặc -2"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-textMuted hover:text-gray-700 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-primary text-textPrimary px-6 py-2 rounded-lg font-medium hover:bg-tertiary transition-colors"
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
