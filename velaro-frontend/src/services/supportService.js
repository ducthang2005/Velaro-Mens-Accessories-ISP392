import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { extractUploadErrorMessage, prepareImageFormData } from "../utils/imageOptimizer";

const supportService = {
    getAllTickets: async () => {
        const { data } = await api.get(API_ENDPOINTS.SUPPORT_TICKETS);
        return Array.isArray(data) ? data : [];
    },

    getTicketDetail: async (id) => {
        const { data } = await api.get(API_ENDPOINTS.SUPPORT_TICKET_DETAIL(id));
        return data || null;
    },

    replyTicket: async (id, payload) => {
        const { data } = await api.post(API_ENDPOINTS.SUPPORT_TICKET_REPLY(id), payload);
        return data;
    },

    updateTicketStatus: async (id, status) => {
        const { data } = await api.put(API_ENDPOINTS.SUPPORT_TICKET_STATUS(id), { status });
        return data;
    },

    deleteMyTicket: async (id) => {
        const { data } = await api.delete(API_ENDPOINTS.SUPPORT_TICKET_DELETE(id));
        return data;
    },

    deleteClosedTickets: async () => {
        const { data } = await api.delete(API_ENDPOINTS.SUPPORT_TICKETS_DELETE_CLOSED);
        return data;
    },

    uploadImage: async (fileOrFormData) => {
        try {
            const optimizedFormData = await prepareImageFormData(fileOrFormData, {
                maxWidth: 1600,
                maxHeight: 1600,
                quality: 0.82,
            });
            const { data } = await api.post(API_ENDPOINTS.SUPPORT_UPLOAD, optimizedFormData);
            return data;
        } catch (error) {
            throw new Error(extractUploadErrorMessage(error, "Tải ảnh lên thất bại"), { cause: error });
        }
    },
};

export default supportService;
