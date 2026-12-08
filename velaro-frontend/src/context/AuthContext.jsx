import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // AUTO LOAD khi F5
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("user");

        try {
            const parsed = saved ? JSON.parse(saved) : null;
            // Xóa session bị lỗi (không có role do cache cũ)
            if (parsed && !parsed.role) {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                return null;
            }
            return parsed;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token");
    });

    // Tự động đồng bộ fullName cho các phiên đã đăng nhập từ trước
    useEffect(() => {
        if (!token || !user || user.fullName) return;

        let cancelled = false;
        api.get(API_ENDPOINTS.ACCOUNT_PROFILE)
            .then((res) => {
                if (cancelled) return;
                const profile = res?.data;
                const resolvedName = profile?.fullName || profile?.name;
                if (resolvedName || profile?.avatarUrl) {
                    setUser((prev) => {
                        if (!prev) return prev;
                        const updated = {
                            ...prev,
                            fullName: resolvedName || prev.fullName,
                            avatarUrl: profile?.avatarUrl || prev.avatarUrl,
                        };
                        localStorage.setItem("user", JSON.stringify(updated));
                        return updated;
                    });
                }
            })
            .catch(() => {
                // Giữ nguyên session nếu API profile tạm thời không phản hồi
            });

        return () => {
            cancelled = true;
        };
    }, [token, user]);

    // LOGIN
    const login = (data) => {
        const userData = {
            ...data,
            email: data?.email,
            role: data?.role,
            avatarUrl: data?.avatarUrl,
            fullName: data?.fullName || data?.name || data?.username,
        };

        const tokenData = data?.token;

        setUser(userData);
        setToken(tokenData);

        // tránh lưu undefined gây lỗi JSON.parse sau này
        if (userData) {
            localStorage.setItem("user", JSON.stringify(userData));
        }

        if (tokenData) {
            localStorage.setItem("token", tokenData);
        }
    };

    // UPDATE USER INFO (vd: avatarUrl, fullName)
    const updateUser = (newData) => {
        setUser((prev) => {
            if (!prev) return prev;
            const updatedUser = { ...prev, ...newData };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            return updatedUser;
        });
    };

    // LOGOUT
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

// hook tiện dùng
export const useAuth = () => useContext(AuthContext);
