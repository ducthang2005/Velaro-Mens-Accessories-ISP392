import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const returnService = {
    create: async (payload) => {
        const res = await fetch(`${API_BASE_URL}/returns`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || "Gửi yêu cầu trả hàng thất bại");
        }
        return res.json();
    },

    getMyReturns: async () => {
        const res = await fetch(`${API_BASE_URL}/returns/my`, { headers: getHeaders() });
        if (!res.ok) throw new Error("Không tải được danh sách yêu cầu trả hàng");
        return res.json();
    },

    getAllStaffReturns: async () => {
        const { data } = await api.get(API_ENDPOINTS.STAFF_RETURNS);
        return Array.isArray(data) ? data : [];
    },

    getStaffReturns: async (status = "all") => {
        const params = status && status !== "all" ? { status } : undefined;
        const { data } = await api.get(API_ENDPOINTS.STAFF_RETURNS, { params });
        return Array.isArray(data) ? data : [];
    },

    approveReturn: async (id) => {
        const { data } = await api.put(API_ENDPOINTS.STAFF_RETURN_APPROVE(id));
        return data;
    },

    rejectReturn: async (id, rejectReason) => {
        const { data } = await api.put(API_ENDPOINTS.STAFF_RETURN_REJECT(id), { rejectReason });
        return data;
    },

    markReturning: async (id) => {
        const { data } = await api.put(API_ENDPOINTS.STAFF_RETURN_MARK_RETURNING(id));
        return data;
    },

    markReceived: async (id) => {
        const { data } = await api.put(API_ENDPOINTS.STAFF_RETURN_MARK_RECEIVED(id));
        return data;
    },
};

export default returnService;