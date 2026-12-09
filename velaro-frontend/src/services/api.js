import axios from "axios";

const api = axios.create({
    // Thêm /api vào đây để các service con gọi /auth/login sẽ thành /api/auth/login
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Tự động attach token vào mọi request và gỡ Content-Type mặc định khi gửi FormData
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
        if (typeof config.headers?.delete === "function") {
            config.headers.delete("Content-Type");
        } else if (config.headers) {
            delete config.headers["Content-Type"];
        }
    }
    return config;
});

// Xử lý lỗi global (401, 403)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Chỉ logout nếu thực sự bị 401 (Hết hạn hoặc chưa đăng nhập)
        if (error.response?.status === 401) {
            const token = localStorage.getItem("token");
            const currentPath = window.location.pathname;

            // Chỉ redirect sang /login nếu đã từng đăng nhập hoặc đang ở trang bắt buộc bảo mật
            if (token || currentPath.startsWith("/customer") || currentPath.startsWith("/admin") || currentPath.startsWith("/manager")) {
                localStorage.clear(); // Xóa sạch thông tin cũ
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;