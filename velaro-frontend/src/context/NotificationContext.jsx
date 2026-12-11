import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import notificationService from "../services/notificationService";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import { shouldSuppressSsePaymentToast } from "../utils/paymentToast";

const NotificationContext = createContext(null);

const FALLBACK_POLL_MS = 60000;
const MAX_SSE_RETRIES = 3;

const normalizeNotification = (n) => {
    if (!n) return n;
    return {
        ...n,
        isRead: Boolean(n.isRead ?? n.read),
    };
};

export function NotificationProvider({ children }) {
    const { user, token } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState("ALL");
    const [sseConnected, setSseConnected] = useState(false);
    const [lastPaymentEvent, setLastPaymentEvent] = useState(null);
    const [lastStaffOrderEvent, setLastStaffOrderEvent] = useState(null);

    const eventSourceRef = useRef(null);
    const reconnectTimerRef = useRef(null);
    const fallbackTimerRef = useRef(null);
    const retryCountRef = useRef(0);
    const activeCategoryRef = useRef("ALL");
    const isAuthenticated = Boolean(token && user);

    useEffect(() => {
        activeCategoryRef.current = activeCategory;
    }, [activeCategory]);

    const clearAllTimers = useCallback(() => {
        if (reconnectTimerRef.current) {
            clearTimeout(reconnectTimerRef.current);
            reconnectTimerRef.current = null;
        }
        if (fallbackTimerRef.current) {
            clearInterval(fallbackTimerRef.current);
            fallbackTimerRef.current = null;
        }
    }, []);

    const closeStream = useCallback(() => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
        setSseConnected(false);
    }, []);

    const fetchUnreadCount = useCallback(async () => {
        if (!token || !user) return;
        try {
            const res = await notificationService.getUnreadCount();
            setUnreadCount(res?.unreadCount ?? 0);
        } catch (err) {
            console.error("Lỗi khi lấy số thông báo chưa đọc:", err);
        }
    }, [token, user]);

    const fetchNotifications = useCallback(async (category = activeCategoryRef.current, page = 0, size = 15) => {
        if (!token || !user) return;
        setLoading(true);
        try {
            const res = await notificationService.getNotifications(page, size, category);
            setNotifications(Array.isArray(res?.content) ? res.content.map(normalizeNotification) : []);
        } catch (err) {
            console.error("Lỗi khi lấy danh sách thông báo:", err);
        } finally {
            setLoading(false);
        }
    }, [token, user]);

    const startFallbackPolling = useCallback(() => {
        if (fallbackTimerRef.current) return;
        fallbackTimerRef.current = setInterval(() => {
            fetchUnreadCount();
        }, FALLBACK_POLL_MS);
    }, [fetchUnreadCount]);

    const stopFallbackPolling = useCallback(() => {
        if (fallbackTimerRef.current) {
            clearInterval(fallbackTimerRef.current);
            fallbackTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            closeStream();
            clearAllTimers();
            retryCountRef.current = 0;
            setNotifications([]);
            setUnreadCount(0);
            setLastPaymentEvent(null);
            setLastStaffOrderEvent(null);
            return;
        }

        let cancelled = false;

        const connectSse = async () => {
            if (cancelled) return;
            closeStream();

            try {
                const ticketRes = await notificationService.createStreamTicket();
                if (cancelled || !ticketRes?.ticket) return;

                const baseURL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(/\/$/, "");
                const streamUrl = `${baseURL}${API_ENDPOINTS.NOTIFICATION_STREAM}?ticket=${encodeURIComponent(ticketRes.ticket)}`;
                const es = new EventSource(streamUrl);
                eventSourceRef.current = es;

                es.onopen = () => {
                    if (cancelled) return;
                    retryCountRef.current = 0;
                    setSseConnected(true);
                    stopFallbackPolling();
                    fetchUnreadCount();
                };

                es.addEventListener("notification", (event) => {
                    try {
                        const incoming = normalizeNotification(JSON.parse(event.data));
                        if (!incoming || !incoming.notificationId) return;

                        setUnreadCount((prev) => prev + 1);
                        setNotifications((prev) => {
                            const cat = activeCategoryRef.current;
                            if (cat !== "ALL" && incoming.category && incoming.category !== cat) {
                                return prev;
                            }
                            if (prev.some((n) => n.notificationId === incoming.notificationId)) {
                                return prev;
                            }
                            return [incoming, ...prev];
                        });

                        const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
                        if (incoming.title && !shouldSuppressSsePaymentToast(incoming, currentPath)) {
                            toast.info(`${incoming.title}${incoming.message ? `: ${incoming.message}` : ""}`, {
                                toastId: `notif-${incoming.notificationId}`,
                            });
                        }
                    } catch (err) {
                        console.error("Failed to parse SSE notification event:", err);
                    }
                });

                es.addEventListener("payment_confirmed", (event) => {
                    try {
                        const payload = JSON.parse(event.data);
                        setLastPaymentEvent({ ...payload, receivedAt: Date.now() });
                    } catch (err) {
                        console.error("Failed to parse SSE payment_confirmed event:", err);
                    }
                });

                es.addEventListener("staff_new_order", (event) => {
                    try {
                        const payload = JSON.parse(event.data);
                        setLastStaffOrderEvent({ ...payload, receivedAt: Date.now() });
                        if (payload?.orderCode) {
                            toast.info(`Đơn hàng mới #${payload.orderCode} từ ${payload.customerName || "Khách hàng"}`, {
                                toastId: `staff-order-${payload.orderCode}`,
                            });
                        }
                    } catch (err) {
                        console.error("Failed to parse SSE staff_new_order event:", err);
                    }
                });

                es.onerror = () => {
                    if (cancelled) return;
                    closeStream();
                    retryCountRef.current += 1;

                    if (retryCountRef.current <= MAX_SSE_RETRIES) {
                        const delay = Math.min(15000, 2000 * retryCountRef.current);
                        reconnectTimerRef.current = setTimeout(connectSse, delay);
                    } else {
                        startFallbackPolling();
                    }
                };
            } catch (err) {
                if (cancelled) return;
                retryCountRef.current += 1;
                if (retryCountRef.current <= MAX_SSE_RETRIES) {
                    reconnectTimerRef.current = setTimeout(connectSse, 3000 * retryCountRef.current);
                } else {
                    startFallbackPolling();
                }
            }
        };

        fetchUnreadCount();
        connectSse();

        return () => {
            cancelled = true;
            closeStream();
            clearAllTimers();
        };
    }, [isAuthenticated, user?.email, token, closeStream, clearAllTimers, fetchUnreadCount, startFallbackPolling, stopFallbackPolling]);

    const markAsRead = useCallback(async (notificationId) => {
        try {
            await notificationService.markAsRead(notificationId);
            setNotifications((prev) =>
                prev.map((n) =>
                    n.notificationId === notificationId
                        ? { ...n, isRead: true, readAt: n.readAt || new Date().toISOString() }
                        : n
                )
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Lỗi khi đánh dấu đã đọc:", err);
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        try {
            await notificationService.markAllAsRead();
            const nowIso = new Date().toISOString();
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || nowIso })));
            setUnreadCount(0);
        } catch (err) {
            console.error("Lỗi khi đánh dấu tất cả đã đọc:", err);
        }
    }, []);

    const deleteNotification = useCallback(async (notificationId) => {
        try {
            const target = notifications.find((n) => n.notificationId === notificationId);
            await notificationService.deleteNotification(notificationId);
            setNotifications((prev) => prev.filter((n) => n.notificationId !== notificationId));
            if (target && !target.isRead) {
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (err) {
            console.error("Lỗi khi xóa thông báo:", err);
        }
    }, [notifications]);

    const deleteReadNotifications = useCallback(async () => {
        try {
            await notificationService.deleteReadNotifications();
            setNotifications((prev) => prev.filter((n) => !n.isRead));
        } catch (err) {
            console.error("Lỗi khi xóa thông báo đã đọc:", err);
        }
    }, []);

    const changeCategory = useCallback(async (category) => {
        setActiveCategory(category);
        await fetchNotifications(category, 0, 15);
    }, [fetchNotifications]);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                loading,
                activeCategory,
                sseConnected,
                lastPaymentEvent,
                lastStaffOrderEvent,
                fetchNotifications,
                fetchUnreadCount,
                changeCategory,
                markAsRead,
                markAllAsRead,
                deleteNotification,
                deleteReadNotifications,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationContext);
    if (!ctx) {
        return {
            notifications: [],
            unreadCount: 0,
            loading: false,
            activeCategory: "ALL",
            sseConnected: false,
            lastPaymentEvent: null,
            lastStaffOrderEvent: null,
            fetchNotifications: async () => {},
            fetchUnreadCount: async () => {},
            changeCategory: async () => {},
            markAsRead: async () => {},
            markAllAsRead: async () => {},
            deleteNotification: async () => {},
            deleteReadNotifications: async () => {},
        };
    }
    return ctx;
}
