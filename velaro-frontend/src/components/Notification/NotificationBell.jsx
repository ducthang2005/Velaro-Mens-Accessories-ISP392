import { useState, useEffect, useRef, useCallback } from "react";
import { Bell } from "lucide-react";
import notificationService from "../../services/notificationService";
const POLL_INTERVAL = 30000; // 30s

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const result = await notificationService.getUnreadCount();
            setUnreadCount(result.unreadCount);
        } catch (err) {
            console.error("Lỗi khi lấy số thông báo chưa đọc:", err);
        }
    }, []);

    const fetchNotifications = useCallback(async () => {
        try {
            const result = await notificationService.getNotifications();
            setNotifications(result.content);
        } catch (err) {
            console.error("Lỗi khi lấy danh sách thông báo:", err);
        }
    }, []);

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleDropdown = async () => {
        const next = !open;
        setOpen(next);
        if (next) await fetchNotifications();
    };

    const handleMarkAsRead = async (id) => {
        try {
            await notificationService.markAsRead(id);

            setNotifications((prev) =>
                prev.map((n) =>
                    n.notificationId === id
                        ? { ...n, isRead: true }
                        : n
                )
            );

            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Lỗi khi đánh dấu đã đọc:", err);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();

            setNotifications((prev) =>
                prev.map((n) => ({ ...n, isRead: true }))
            );

            setUnreadCount(0);
        } catch (err) {
            console.error("Lỗi khi đánh dấu tất cả đã đọc:", err);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={toggleDropdown}
                className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
                aria-label="Thông báo"
            >
                <Bell className="w-6 h-6 text-gray-700" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <span className="font-semibold text-gray-800">Thông báo</span>
                        {unreadCount > 0 && (
                            <button onClick={handleMarkAllAsRead} className="text-sm text-blue-600 hover:underline">
                                Đánh dấu đã đọc tất cả
                            </button>
                        )}
                    </div>

                    {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-gray-500 text-sm">Chưa có thông báo nào</p>
                    ) : (
                        notifications.map((n) => (
                            <div
                                key={n.notificationId}
                                onClick={() => !n.isRead && handleMarkAsRead(n.notificationId)}
                                className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 ${!n.isRead ? "bg-blue-50" : ""
                                    }`}
                            >
                                <div className="flex items-start gap-2">
                                    {!n.isRead && (
                                        <span className="w-2 h-2 mt-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                                    )}
                                    <div>
                                        <p className="font-medium text-sm text-gray-800">{n.title}</p>
                                        <p className="text-sm text-gray-600">{n.message}</p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(n.createdAt).toLocaleString("vi-VN")}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}