import { ROUTES } from "../constants/routes";

export const redirectByRole = (role, navigate) => {
    switch (role) {
        case "admin":
            navigate("/admin/dashboard");
            break;

        case "manager":
            navigate(ROUTES.MANAGER_DASHBOARD);
            break;

        case "staff":
            navigate(ROUTES.STAFF_DASHBOARD);
            break;

        case "customer":
        default:
            navigate(ROUTES.HOME);
            break;
    }
};