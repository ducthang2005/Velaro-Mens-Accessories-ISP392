import api from './api'; // ĐÃ SỬA: Bỏ cặp dấu ngoặc nhọn { } đi để khớp với export default của api.js

export const brandService = {
    // 1. Lấy danh sách thương hiệu
    getAllBrands: () => api.get('/brands'), // Lưu ý: Do baseURL đã có sẵn "/api", ở đây chỉ cần gọi "/brands"
    
    // 2. Upload ảnh logo lên Cloudflare R2
    uploadLogo: (formData) => api.post('/brands/upload-logo', formData, {
        headers: { "Content-Type": "multipart/form-data" }
    }),
    
    // 3. Tạo mới thương hiệu
    createBrand: (data) => api.post('/brands', data),
    
    // 4. Cập nhật thương hiệu
    updateBrand: (id, data) => api.put(`/brands/${id}`, data),
    
    // 5. Xóa thương hiệu (Ẩn trạng thái theo BR-06)
    deleteBrand: (id) => api.delete(`/brands/${id}`)
};