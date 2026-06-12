export const redirectByRole = (role, navigate) => {
    switch (role) {
        case "admin":
            navigate("/admin/dashboard");
            break;

        case "manager":
            navigate("/manager/dashboard");
            break;

        case "staff":
            navigate("/staff/dashboard");
            break;

        case "customer":
        default:
            navigate("/");
            break;
    }
};