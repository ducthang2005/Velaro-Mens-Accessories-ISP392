import { Link } from "react-router-dom";
import { AlertTriangle, Wrench } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import velaroCrest from "../assets/images/velaro-gold-crest.webp";
import { useAuth } from "../context/AuthContext";
import { useSystemSettings } from "../context/SystemSettingsContext";
import { ROUTES } from "../constants/routes";

export default function MainLayout({ children }) {
    const { user } = useAuth();
    const { settings } = useSystemSettings();

    const isInternalUser =
        user && ["admin", "manager", "staff"].includes(String(user.role || "").toLowerCase());

    if (settings.maintenanceEnabled && !isInternalUser) {
        return (
            <div className="min-h-screen bg-primary text-textPrimary flex flex-col items-center justify-center px-4 py-12 text-center">
                <div className="w-full max-w-md rounded-2xl border border-borderColor bg-white p-8 shadow-xl space-y-5 dark:bg-[#161616]">
                    <div className="flex flex-col items-center gap-2">
                        <img src={velaroCrest} alt="Velaro" className="h-12 w-12 object-contain" />
                        <span className="font-luxury text-lg font-bold tracking-[0.22em] text-textPrimary">
                            VELARO
                        </span>
                    </div>

                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accentGold/35 bg-accentGold/10 text-accentGold">
                        <Wrench size={22} />
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-xl font-bold text-textPrimary">
                            Cửa hàng đang bảo trì định kỳ
                        </h1>
                        <p className="text-sm text-textSecondary leading-relaxed">
                            {settings.maintenanceMessage}
                        </p>
                    </div>

                    <div className="pt-2 border-t border-borderColor">
                        <Link
                            to={ROUTES.LOGIN}
                            className="inline-flex items-center justify-center rounded-xl border border-borderColor bg-primary px-4 py-2 text-xs font-semibold text-textSecondary hover:border-accentGold hover:text-accentGold transition-colors dark:bg-[#222222]"
                        >
                            Đăng nhập dành cho nhân sự nội bộ
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-primary text-textPrimary flex flex-col">
            <Navbar />
            <main className="pt-[72px] flex-grow min-h-[calc(100vh-72px)]">
                {settings.maintenanceEnabled && isInternalUser && (
                    <div className="border-b border-amber-500/30 bg-amber-500/12 px-4 py-2 text-center text-xs font-medium text-amber-800 dark:text-amber-200">
                        <span className="inline-flex items-center gap-1.5">
                            <AlertTriangle size={14} className="shrink-0 text-amber-600 dark:text-amber-300" />
                            <span>
                                <strong>Chế độ bảo trì đang BẬT</strong> — Khách hàng đang thấy màn hình bảo trì (chỉ nhân sự nội bộ xem được cửa hàng).
                            </span>
                        </span>
                    </div>
                )}
                {children}
            </main>
            <Footer />
        </div>
    );
}
