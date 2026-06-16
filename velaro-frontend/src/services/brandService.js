import api from './api';

export const brandService = {
    getAllBrands: () => api.get('/api/brands'), 
    
    uploadLogo: (formData) => api.post('/api/brands/upload-logo', formData, {
        headers: { "Content-Type": "multipart/form-data" }
    }),
    
    createBrand: (data) => api.post('/api/brands', data),
    
    updateBrand: (id, data) => api.put(`/api/brands/${id}`, data),
    
    deleteBrand: (id) => api.delete(`/api/brands/${id}`)
};