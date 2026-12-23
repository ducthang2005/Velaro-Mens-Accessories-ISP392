import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import adminService from "../services/adminService";

export const DEFAULT_PUBLIC_SETTINGS = {
    codEnabled: true,
    vnpayEnabled: true,
    sepayEnabled: true,
    maintenanceEnabled: false,
    maintenanceMessage:
        "Hệ thống Velaro đang được bảo trì định kỳ để nâng cao trải nghiệm. Quý khách vui lòng quay lại sau ít phút.",
    aiChatboxEnabled: true,
};

const SystemSettingsContext = createContext({
    settings: DEFAULT_PUBLIC_SETTINGS,
    loaded: false,
    refreshPublicSettings: async () => {},
});

export function SystemSettingsProvider({ children }) {
    const [settings, setSettings] = useState(DEFAULT_PUBLIC_SETTINGS);
    const [loaded, setLoaded] = useState(false);
    const lastFetchedAtRef = useRef(0);
    const inFlightPromiseRef = useRef(null);

    const refreshPublicSettings = useCallback(async ({ force = false } = {}) => {
        if (inFlightPromiseRef.current) {
            return inFlightPromiseRef.current;
        }
        const now = Date.now();
        if (!force && now - lastFetchedAtRef.current < 3000) {
            return;
        }
        const requestPromise = (async () => {
            try {
                const data = await adminService.getPublicSettings();
                if (data && typeof data === "object") {
                    setSettings({
                        ...DEFAULT_PUBLIC_SETTINGS,
                        ...data,
                    });
                }
            } catch {
                // Fail-open: keep safe defaults if public settings endpoint is unreachable
            } finally {
                lastFetchedAtRef.current = Date.now();
                inFlightPromiseRef.current = null;
                setLoaded(true);
            }
        })();
        inFlightPromiseRef.current = requestPromise;
        return requestPromise;
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void refreshPublicSettings({ force: true });
        }, 0);

        const handleFocus = () => {
            void refreshPublicSettings();
        };
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                void refreshPublicSettings();
            }
        };

        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibility);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [refreshPublicSettings]);

    return (
        <SystemSettingsContext.Provider
            value={{ settings, loaded, refreshPublicSettings }}
        >
            {children}
        </SystemSettingsContext.Provider>
    );
}

export function useSystemSettings() {
    return useContext(SystemSettingsContext);
}
