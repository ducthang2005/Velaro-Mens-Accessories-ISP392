import { createContext, useContext, useState } from "react";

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
        } catch (e) {
            return null;
        }
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token");
    });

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

    // UPDATE USER INFO (vd: avatarUrl)
    const updateUser = (newData) => {
        if (user) {
            const updatedUser = { ...user, ...newData };
            setUser(updatedUser);
            localStorage.setItem("user", JSON.stringify(updatedUser));
        }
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