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
};

export default returnService;