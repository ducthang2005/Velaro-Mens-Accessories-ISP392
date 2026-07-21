import { useEffect, useState } from "react";
import comboService from "../../services/comboService";
import productService from "../../services/productService";
import { toast } from "react-toastify";
import Select from "react-select";

export default function ComboManagePage({ isActive }) {
  const [combos, setCombos] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ 
    comboName: "", 
    description: "", 
    price: 0, 
    originalPrice: 0, 
    status: "active" 
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGalleryImages, setExistingGalleryImages] = useState([]);
  
  const [comboItems, setComboItems] = useState([
    { productId: "", quantity: 1 }
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;
  const [searchTerm, setSearchTerm] = useState("");

  const productOptions = products.map(p => ({
    value: p.productId,
    label: p.productName
  }));

  const addComboItemRow = () => {
    setComboItems(prev => [...prev, { productId: "", quantity: 1 }]);
  };

  const removeComboItemRow = (index) => {
    setComboItems(prev => prev.filter((_, i) => i !== index));
  };

  const updateComboItem = (index, field, value) => {
    setComboItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    setGalleryFiles(prev => [...prev, ...files]);
    const previews = files.map(file => URL.createObjectURL(file));
    setGalleryPreviews(prev => [...prev, ...previews]);
  };

  const removeGalleryFile = (index) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingGalleryImage = async (imageId) => {
    if (!window.confirm("Xác nhận xóa ảnh này?")) return;
    try {
      await comboService.deleteGalleryImage(imageId);
      setExistingGalleryImages(prev => prev.filter(img => img.imageId !== imageId));
      toast.success("Đã xóa ảnh phụ");
    } catch (error) {
      toast.error("Xóa ảnh phụ thất bại");
    }
  };

  useEffect(() => {
    if (isActive !== false) {
      fetchData();
    }
  }, [isActive]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const combosData = await comboService.getAll();
      setCombos(combosData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
    
    // Tải danh sách sản phẩm ngầm ở background
    if (products.length === 0) {
        try {
            const productsData = await productService.getAll();
            setProducts(productsData);
        } catch (error) {
            console.error("Failed to fetch products in background:", error);
        }
    }
  };

  const loadProductsIfNeeded = async () => {
      if (products.length === 0) {
          toast.info("Đang tải danh sách sản phẩm...", { autoClose: 1000 });
          try {
              const productsData = await productService.getAll();
              setProducts(productsData);
          } catch (error) {
              console.error(error);
              toast.error("Lỗi tải danh sách sản phẩm");
          }
      }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // The fetchCombos function is replaced by fetchData above.
  const fetchCombos = async () => {
    try {
      const data = await comboService.getAll();
      setCombos(data);
    } catch (error) {
      console.error(error);
    }
  };

  const openCreate = async () => {
    await loadProductsIfNeeded();
    setEditItem(null);
    setForm({ 
        comboName: "", 
        description: "", 
        price: 0, 
        originalPrice: 0, 
        status: "active" 
    });
    setFormError("");
    setThumbnail(null);
    setThumbnailPreview(null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setExistingGalleryImages([]);
    setComboItems([{ productId: "", quantity: 1 }]);
    setShowModal(true);
  };

  const openEdit = async (combo) => {
    await loadProductsIfNeeded();
    setEditItem(combo);
    setForm({ 
        comboName: combo.comboName, 
        description: combo.description || "", 
        price: combo.price || 0,
        originalPrice: combo.originalPrice || 0,
        status: combo.status || "active"
    });
    setFormError("");
    setThumbnail(null);
    setThumbnailPreview(combo.imageUrl || null);
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setComboItems([{ productId: "", quantity: 1 }]);
    setShowModal(true);
    
    try {
      const [gallery, items] = await Promise.all([
        comboService.getGalleryImages(combo.comboId),
        comboService.getComboItems(combo.comboId)
      ]);
      setExistingGalleryImages(gallery || []);
      if (items && items.length > 0) {
        setComboItems(items.map(item => ({
          productId: item.product.productId,
          quantity: item.quantity
        })));
      } else {
        setComboItems([{ productId: "", quantity: 1 }]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async () => {
    if (!form.comboName) {
      setFormError("Vui lòng nhập tên Combo.");
      return;
    }
    
    const validItems = comboItems.filter(item => item.productId !== "" && item.quantity > 0);
    if (validItems.length === 0) {
        setFormError("Vui lòng chọn ít nhất 1 sản phẩm cho Combo.");
        return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl = editItem?.imageUrl || null;

      if (thumbnail) {
        const formData = new FormData();
        formData.append("file", thumbnail);
        const uploadRes = await comboService.uploadThumbnail(formData);
        finalImageUrl = uploadRes.url;
      }

      const comboDataToSave = {
        ...form,
        imageUrl: finalImageUrl
      };

      let savedCombo;
      if (editItem) {
        savedCombo = await comboService.update(editItem.comboId, comboDataToSave);
        toast.success("Cập nhật Combo thành công!");
      } else {
        savedCombo = await comboService.create(comboDataToSave);
        toast.success("Thêm mới Combo thành công!");
      }

      const comboId = savedCombo.comboId || editItem?.comboId;

      if (comboId) {
        // Save items
        await comboService.updateComboItems(comboId, validItems.map(item => ({
            productId: parseInt(item.productId),
            quantity: parseInt(item.quantity)
        })));

        if (galleryFiles.length > 0) {
            for (const file of galleryFiles) {
                const fd = new FormData();
                fd.append("file", file);
                await comboService.uploadGalleryImage(comboId, fd);
            }
        }
      }

      setShowModal(false);
      fetchCombos();
    } catch (error) {
      console.error("Full error:", error);
      console.error("Response data:", error.response?.data);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || "Lỗi không xác định";
      toast.error(`Thao tác thất bại: ${errorMsg}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận xóa Combo này?")) return;
    try {
      await comboService.delete(id);
      toast.success("Xóa Combo thành công.");
      fetchCombos();
    } catch (error) {
      toast.error("Xóa Combo thất bại. Vui lòng thử lại.");
    }
  };

  if (loading) return <div className="p-6">Đang tải...</div>;

  const filteredCombos = combos.filter((c) =>
    (c.comboName || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(
    filteredCombos.length / itemsPerPage
  );

  const currentCombos = filteredCombos.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const rowHeightClass = "h-[60px] min-h-[60px]";

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-textPrimary">Quản lý Combo</h1>
        <div className="absolute left-[60%] -translate-x-1/2 text-sm text-textSecondary mt-1">
          Tổng số: <span className="text-textPrimary font-medium">{filteredCombos.length}</span> Combo
        </div>
        <button
          onClick={openCreate}
          className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg"
        >
          + Thêm Combo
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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
          </svg>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên Combo..."
            className="w-full bg-secondary border border-borderColor rounded-lg pl-9 pr-8 py-2 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-gray-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-borderColor min-h-[354px]">
        <table className="w-full table-fixed text-sm text-textSecondary">
          <thead className="bg-secondary text-textSecondary border-b border-borderColor">
            <tr>
              <th className="w-14 px-4 py-3 text-left font-medium">ID</th>
              <th className="w-[15%] px-4 py-3 text-center font-medium">Hình ảnh</th>
              <th className="w-[25%] px-4 py-3 text-left font-medium">Tên Combo</th>
              <th className="w-[20%] px-4 py-3 text-left font-medium">Giá</th>
              <th className="w-[15%] px-4 py-3 text-center font-medium">Trạng thái</th>
              <th className="w-[15%] px-4 py-3 text-center font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {currentCombos.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-textSecondary">
                  Chưa có Combo nào được tạo
                </td>
              </tr>
            ) : (
              currentCombos.map(c => (
                <tr key={c.comboId} className={`hover:bg-tertiary transition-colors border-b border-borderColor/50 last:border-0 ${rowHeightClass}`}>
                  <td className={`px-4 py-2 align-middle leading-none ${rowHeightClass}`}>{c.comboId}</td>
                  <td className={`px-4 py-2 align-middle text-center ${rowHeightClass}`}>
                     {c.imageUrl ? (
                         <img src={c.imageUrl} alt={c.comboName} className="h-10 w-16 object-cover rounded shadow-sm mx-auto" />
                     ) : (
                         <div className="h-10 w-16 bg-gray-200 rounded mx-auto flex items-center justify-center text-xs text-gray-500">No Img</div>
                     )}
                  </td>
                  <td className={`px-4 py-2 align-middle font-medium text-textPrimary leading-none ${rowHeightClass}`}>{c.comboName}</td>
                  <td className={`px-4 py-2 align-middle leading-none ${rowHeightClass}`}>
                    <div className="flex flex-col">
                        <span className="text-textPrimary font-semibold">{c.price?.toLocaleString("vi-VN")}₫</span>
                        {c.originalPrice > c.price && (
                             <span className="text-xs line-through text-textMuted">{c.originalPrice.toLocaleString("vi-VN")}₫</span>
                        )}
                    </div>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center ${rowHeightClass}`}>
                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                         {c.status === 'active' ? 'Đang kích hoạt' : 'Đã ẩn'}
                     </span>
                  </td>
                  <td className={`px-4 py-2 align-middle text-center leading-none ${rowHeightClass}`}>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 rounded transition-colors"
                        title="Sửa thông tin"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button
                        onClick={() => handleDelete(c.comboId)}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
                        title="Xóa Combo"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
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
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-3 py-1.5 text-sm bg-tertiary text-textPrimary rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trang sau
          </button>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-primary/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">
                {editItem ? "Sửa Combo" : "Thêm Combo mới"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-textMuted hover:text-red-500 text-2xl leading-none" title="Hủy">&times;</button>
            </div>

            {formError && <p className="text-red-500 text-sm mb-3">{formError}</p>}

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Tên Combo *</label>
                <input
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.comboName}
                  onChange={e => setForm(prev => ({ ...prev, comboName: e.target.value }))}
                  placeholder="Nhập tên Combo (VD: Velaro Essential Set)"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Mô tả chi tiết</label>
                <textarea
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Nhập mô tả Combo..."
                />
              </div>

              <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">Giá ưu đãi (VND) *</label>
                    <input
                        type="number"
                        className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                        value={form.price}
                        onChange={e => setForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-700">Giá gốc (VND)</label>
                    <input
                        type="number"
                        className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                        value={form.originalPrice}
                        onChange={e => setForm(prev => ({ ...prev, originalPrice: Number(e.target.value) }))}
                    />
                  </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Trạng thái</label>
                <select
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                  value={form.status}
                  onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  {editItem ? "Thay ảnh đại diện mới" : "Ảnh đại diện (thumbnail)"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                />
                {thumbnailPreview && (
                  <div className="relative mt-2 inline-block w-full">
                    <img src={thumbnailPreview} alt="thumbnail preview" className="w-full h-40 object-cover rounded border" />
                    <button
                      type="button"
                      onClick={() => { setThumbnail(null); setThumbnailPreview(null); }}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Ảnh phụ (Gallery)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleGalleryChange}
                  className="w-full border rounded px-3 py-2 mt-1 text-sm text-black"
                />
                
                {(existingGalleryImages.length > 0 || galleryPreviews.length > 0) && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {existingGalleryImages.map(img => (
                      <div key={img.imageId} className="relative group">
                        <img src={img.imageUrl} alt="gallery" className="w-full h-24 object-cover rounded border" />
                        <button
                          type="button"
                          onClick={() => removeExistingGalleryImage(img.imageId)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {galleryPreviews.map((preview, i) => (
                      <div key={i} className="relative group">
                        <img src={preview} alt={`preview-${i}`} className="w-full h-24 object-cover rounded border" />
                        <button
                          type="button"
                          onClick={() => removeGalleryFile(i)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-0.5 rounded-b">
                          Mới
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Sản phẩm trong Combo ── */}
              <div>
                <label className="text-sm font-medium text-gray-700">Sản phẩm trong Combo *</label>
                <div className="flex flex-col gap-2 mt-1">
                  {comboItems.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center border rounded p-2">
                      <div className="flex-1">
                        <Select 
                          className="text-sm text-black"
                          options={productOptions}
                          value={productOptions.find(opt => opt.value === item.productId) || null}
                          onChange={selected => updateComboItem(i, "productId", selected ? selected.value : "")}
                          placeholder="-- Tìm hoặc chọn sản phẩm --"
                          isSearchable
                          isClearable
                          menuPortalTarget={document.body}
                          styles={{ 
                            menuPortal: base => ({ ...base, zIndex: 9999 }),
                            control: base => ({
                              ...base,
                              minHeight: '38px',
                              height: '38px',
                              borderColor: '#d1d5db',
                              boxShadow: 'none',
                              '&:hover': { borderColor: '#9ca3af' }
                            }),
                            valueContainer: base => ({
                              ...base,
                              padding: '0 8px'
                            }),
                            option: (base, state) => ({
                              ...base,
                              padding: '6px 10px',
                              fontSize: '13px',
                              backgroundColor: state.isFocused ? '#2563eb' : 'white',
                              color: state.isFocused ? 'white' : 'black',
                              cursor: 'pointer'
                            }),
                            menuList: base => ({
                              ...base,
                              maxHeight: '250px',
                              padding: 0
                            })
                          }}
                        />
                      </div>
                      <input 
                        className="w-20 border rounded px-2 py-1 text-sm text-black h-[38px]" 
                        type="number" 
                        min="1" 
                        placeholder="SL"
                        value={item.quantity} 
                        onChange={e => updateComboItem(i, "quantity", e.target.value)} 
                      />
                      <button type="button" onClick={() => removeComboItemRow(i)}
                        className="text-red-500 text-sm hover:underline flex justify-center px-2 h-[38px] items-center">Xóa</button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addComboItemRow}
                  className="mt-2 text-xs text-blue-600 hover:underline">
                  + Thêm sản phẩm
                </button>
              </div>

            </div>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded border text-sm hover:bg-gray-100 text-black font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Đang lưu..." : (editItem ? "Cập nhật" : "Lưu")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
