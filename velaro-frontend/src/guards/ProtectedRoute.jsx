import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth();

    // chưa login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // sai role
    const role = user?.role?.toLowerCase()?.trim();

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }

    // ok
    return children;
};

export default ProtectedRoute;