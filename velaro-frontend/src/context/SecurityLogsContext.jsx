import { createContext, useContext, useState } from "react";
import adminService from "../services/adminService";

const SecurityLogsContext = createContext();

export const SecurityLogsProvider = ({ children }) => {
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchLogs = async () => {
        try {
            setIsLoading(true);
            const data = await adminService.getSecurityLogs();
            setLogs(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SecurityLogsContext.Provider
            value={{
                logs,
                isLoading,
                fetchLogs
            }}
        >
            {children}
        </SecurityLogsContext.Provider>
    );
};

export const useSecurityLogs = () => {
    return useContext(SecurityLogsContext);
};