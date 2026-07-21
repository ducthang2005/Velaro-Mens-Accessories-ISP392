import api from "./api";

const comboService = {
    getAll: async () => {
        try {
            const response = await api.get("/combos");
            return response.data;
        } catch (error) {
            console.error("Error fetching combos:", error);
            throw error;
        }
    },
    getById: async (id) => {
        try {
            const response = await api.get(`/combos/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error fetching combo ${id}:`, error);
            throw error;
        }
    },
    create: async (comboData) => {
        const { data } = await api.post("/combos", comboData);
        return data;
    },
    update: async (id, comboData) => {
        const { data } = await api.put(`/combos/${id}`, comboData);
        return data;
    },
    delete: async (id) => {
        const { data } = await api.delete(`/combos/${id}`);
        return data;
    },
    getGalleryImages: async (comboId) => {
        const { data } = await api.get(`/combos/${comboId}/gallery`);
        return data;
    },
    uploadGalleryImage: async (comboId, formData) => {
        const { data } = await api.post(`/combos/${comboId}/gallery`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            }
        });
        return data;
    },
    deleteGalleryImage: async (imageId) => {
        const { data } = await api.delete(`/combos/gallery/${imageId}`);
        return data;
    },
    uploadThumbnail: async (formData) => {
        const { data } = await api.post(`/combos/upload-thumbnail`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            }
        });
        return data;
    },
    getComboItems: async (comboId) => {
        const { data } = await api.get(`/combos/${comboId}/items`);
        return data;
    },
    updateComboItems: async (comboId, items) => {
        const { data } = await api.post(`/combos/${comboId}/items`, items);
        return data;
    }
};

export default comboService;
