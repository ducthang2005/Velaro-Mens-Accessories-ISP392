import { useState, useEffect } from 'react';
import inventoryService from '../../services/inventoryService';
import { Search, Plus, Minus, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import InventoryAdjustModal from '../../components/manager/InventoryAdjustModal';
import { TablePageSkeleton } from '../../components/common/VelaroLoader';
import ManagerPagination from '../../components/manager/ManagerPagination';

export default function InventoryPage({ isActive }) {
  const [inventories, setInventories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [adjustMode, setAdjustMode] = useState('add');
  const [submitting, setSubmitting] = useState(false);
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

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentInventories = filteredInventories.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleOpenAdjust = (inv, type = 'add') => {
    setSelectedVariant(inv);
    setAdjustMode(type === 'subtract' ? 'subtract' : 'add');
    setIsModalOpen(true);
  };

  const handleAdjustConfirm = async (amountNum) => {
    if (!amountNum || isNaN(amountNum) || amountNum === 0) {
      toast.error('Vui lòng nhập số lượng hợp lệ');
      return;
    }

    if (selectedVariant.quantity + amountNum < 0) {
      toast.error('Lỗi: Số lượng tồn kho không được nhỏ hơn 0');
      return;
    }

    setSubmitting(true);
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
    } finally {
      setSubmitting(false);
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

  if (isLoading && inventories.length === 0) {
    return <TablePageSkeleton title="Quản lý Kho" />;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-textPrimary">
            Quản lý Kho
          </h1>
          <span className="text-xs sm:text-sm text-textSecondary tabular-nums">
            Tổng số:{" "}
            <span className="text-textPrimary font-semibold">
              {filteredInventories.length}
            </span>{" "}
            sản phẩm
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchInventories}
            className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-borderColor bg-primary px-3.5 py-2 text-xs sm:text-sm font-semibold text-textPrimary transition-colors hover:border-accentGold hover:text-accentGold cursor-pointer dark:bg-[#141414]"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin text-accentGold" : ""} />
            Làm mới
          </button>

          <button
            type="button"
            onClick={handleBulkFillZeroStock}
            className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-textPrimary px-4 py-2 text-xs sm:text-sm font-semibold text-primary shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
          >
            ⚡ Nạp nhanh +20
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative w-full sm:max-w-sm">
          <input
            type="text"
            placeholder="Tìm theo tên SP hoặc SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-borderColor bg-primary/80 pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:outline-none dark:bg-[#141414]"
          />

          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted"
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

      {/* Mobile Card View (< md) */}
      <div className="md:hidden space-y-3">
        {filteredInventories.length === 0 ? (
          <div className="rounded-xl border border-borderColor bg-primary/40 py-10 text-center text-sm text-textSecondary dark:bg-[#141414]">
            Không tìm thấy dữ liệu kho.
          </div>
        ) : (
          currentInventories.map((inv) => {
            const stockBadgeCls =
              inv.quantity > 10
                ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-500/30"
                : inv.quantity > 0
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-500/30"
                  : "bg-red-500/15 text-red-700 dark:text-red-400 border-red-600/30 dark:border-red-500/30";
            return (
              <div
                key={inv.inventoryId}
                className="rounded-xl border border-borderColor bg-primary/50 p-3.5 space-y-2.5 dark:bg-[#141414]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-textPrimary leading-snug">{inv.productName}</h3>
                    <p className="mt-0.5 text-xs text-textMuted font-mono truncate">
                      SKU: {inv.variantSku || "N/A"}
                    </p>
                  </div>
                  <span className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full border text-xs font-bold tabular-nums ${stockBadgeCls}`}>
                    Tồn: {inv.quantity}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-borderColor/60 pt-2">
                  <span className="text-xs text-textSecondary truncate">
                    {inv.variantColor || "Mặc định"}{inv.variantSize ? ` · ${inv.variantSize}` : ""}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(inv, "add")}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-600/25 bg-emerald-500/10 px-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                    >
                      <Plus size={14} /> Nhập
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenAdjust(inv, "subtract")}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-600/25 bg-red-500/10 px-2.5 text-xs font-semibold text-red-700 dark:text-red-400 cursor-pointer"
                    >
                      <Minus size={14} /> Xuất
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop & Tablet Table (>= md) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-borderColor min-h-[354px] bg-secondary/40 dark:bg-secondary">
        <table className="w-full min-w-[720px] text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Sản phẩm</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">SKU</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">Phân loại</th>
              <th className="px-4 py-3 text-center font-semibold whitespace-nowrap">Tồn kho</th>
              <th className="w-24 px-4 py-3 text-center font-semibold whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className={isLoading ? "opacity-60 transition-opacity duration-200" : "transition-opacity duration-200"}>
            {filteredInventories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-textSecondary">Không tìm thấy dữ liệu kho.</td>
              </tr>
            ) : (
              currentInventories.map((inv) => (
                <tr key={inv.inventoryId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-4 py-2 align-middle font-medium text-textPrimary max-w-[260px] truncate ${rowHeightClass}`} title={inv.productName}>{inv.productName}</td>
                  <td className={`px-4 py-2 align-middle text-textSecondary font-mono text-xs whitespace-nowrap ${rowHeightClass}`}>{inv.variantSku || 'N/A'}</td>
                  <td className={`px-4 py-2 align-middle text-textSecondary whitespace-nowrap ${rowHeightClass}`}>{inv.variantColor} {inv.variantSize ? `- ${inv.variantSize}` : ''}</td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <span className={`inline-block px-3 py-1 rounded-md font-bold tabular-nums ${inv.quantity > 10 ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 dark:border-emerald-500/30' : inv.quantity > 0 ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-600/30 dark:border-amber-500/30' : 'bg-red-500/15 text-red-700 dark:text-red-400 border border-red-600/30 dark:border-red-500/30'}`}>
                      {inv.quantity}
                    </span>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center whitespace-nowrap ${rowHeightClass}`}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleOpenAdjust(inv, 'add')}
                        className="p-1 text-emerald-700 dark:text-green-400 hover:text-emerald-800 dark:hover:text-green-300 hover:bg-emerald-500/10 rounded transition-colors cursor-pointer"
                        title="Nhập kho"
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenAdjust(inv, 'subtract')}
                        className="p-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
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

      <ManagerPagination
        currentPage={currentPage}
        totalItems={filteredInventories.length}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
        itemLabel="sản phẩm"
      />

      {/* Adjust Modal */}
      <InventoryAdjustModal
        isOpen={isModalOpen}
        selectedVariant={selectedVariant}
        initialMode={adjustMode}
        submitting={submitting}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAdjustConfirm}
      />
    </div>
  );
}
