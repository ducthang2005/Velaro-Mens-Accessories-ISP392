import { createContext, useContext, useState } from "react";
import adminService from "../services/adminService";

const InternalAccountsContext = createContext();

export const InternalAccountsProvider = ({ children }) => {
    const [accounts, setAccounts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchAccounts = async () => {
        try {
            setIsLoading(true);

            const data = await adminService.getInternalAccounts();

            const mappedData = data.map((acc) => ({
                id: acc.accountId,
                name: acc.fullName,
                email: acc.email,
                role: acc.role,
                status: acc.status,
            }));

            setAccounts(mappedData);
        } catch (error) {
            console.error("Lỗi lấy danh sách tài khoản:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <InternalAccountsContext.Provider
            value={{
                accounts,
                setAccounts,
                isLoading,
                fetchAccounts,
            }}
        >
            {children}
        </InternalAccountsContext.Provider>
    );
};

export const useInternalAccounts = () => {
    return useContext(InternalAccountsContext);
};