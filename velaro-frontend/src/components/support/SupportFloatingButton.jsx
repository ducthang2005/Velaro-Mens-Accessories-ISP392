// File: src/components/support/SupportFloatingButton.jsx
import { Link } from "react-router-dom";

// Thêm { unreadCount } vào tham số của hàm
export default function SupportFloatingButton({ unreadCount = 0 }) {
    return (
        <Link
            to="/customer/support"
            className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-amber-500 text-neutral-900 rounded-full shadow-lg shadow-black/30 px-4 py-3 hover:bg-amber-400 transition group"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
            >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="text-sm font-medium max-w-0 overflow-hidden group-hover:max-w-[140px] transition-all duration-300 whitespace-nowrap">
                Yêu cầu hỗ trợ
            </span>
            
            {/* Logic của bạn vẫn đúng sau khi đã nhận props */}
            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </Link>
    );
}