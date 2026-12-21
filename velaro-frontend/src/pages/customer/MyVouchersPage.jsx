import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Ticket, Copy, Check, Sparkles, ExternalLink, Clock, Tag } from "lucide-react";
import { toast } from "react-toastify";
import voucherService from "../../services/voucherService";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../../constants/routes";

const formatVND = (n) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

const formatDate = (dateStr) => {
    if (!dateStr) return "Không thời hạn";
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
    } catch {
        return dateStr;
    }
};

export default function MyVouchersPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const userEmail = user?.email || "guest";

    const [vouchers, setVouchers] = useState([]);
    const [claimedCodes, setClaimedCodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("unclaimed"); // "unclaimed" | "claimed"
    const [copiedCode, setCopiedCode] = useState(null);

    const storageKey = `velaro_claimed_vouchers_${userEmail}`;

    // Load claimed voucher codes from localStorage
    useEffect(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                setClaimedCodes(JSON.parse(raw));
            } else {
                setClaimedCodes([]);
            }
        } catch (e) {
            console.error("Lỗi đọc danh sách voucher đã lấy:", e);
            setClaimedCodes([]);
        }
    }, [storageKey]);

    // Fetch all available vouchers
    useEffect(() => {
        const fetchVouchers = async () => {
            setLoading(true);
            try {
                // Thử lấy voucher khả dụng cho user trước
                let list = [];
                try {
                    list = await voucherService.getAvailableVouchers();
                } catch {
                    // Nếu lỗi hoặc token chưa gắn, lấy tất cả voucher công khai
                    list = await voucherService.getAllVouchers();
                }

                if (!Array.isArray(list) || list.length === 0) {
                    list = await voucherService.getAllVouchers();
                }

                // Lọc voucher đang hoạt động
                const activeList = (list || []).filter((v) => {
                    const status = String(v.status || "").toLowerCase();
                    return status === "active" || status === "hoạt động";
                });

                setVouchers(activeList);
            } catch (err) {
                console.error("Lỗi tải voucher:", err);
                toast.error("Không thể tải danh sách voucher.");
            } finally {
                setLoading(false);
            }
        };

        fetchVouchers();
    }, []);

    // Phân loại voucher: Chưa lấy vs Đã lấy
    const { unclaimedVouchers, claimedVouchers } = useMemo(() => {
        const claimedSet = new Set(claimedCodes);
        const unclaimed = [];
        const claimed = [];

        vouchers.forEach((v) => {
            if (claimedSet.has(v.voucherCode)) {
                claimed.push(v);
            } else {
                unclaimed.push(v);
            }
        });

        return { unclaimedVouchers: unclaimed, claimedVouchers: claimed };
    }, [vouchers, claimedCodes]);

    // Hành động: Lấy mã voucher
    const handleClaimVoucher = (code) => {
        const updated = Array.from(new Set([...claimedCodes, code]));
        setClaimedCodes(updated);
        localStorage.setItem(storageKey, JSON.stringify(updated));
        toast.success(`Đã lấy thành công voucher: ${code}! Đã chuyển vào mục "Đã lấy".`);
    };

    // Hành động: Sao chép mã
    const handleCopyCode = (code) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.info(`Đã sao chép mã "${code}"`);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    // Hành động: Dùng ngay
    const handleUseNow = (code) => {
        handleCopyCode(code);
        navigate(ROUTES.PRODUCTS);
    };

    const currentList = activeTab === "unclaimed" ? unclaimedVouchers : claimedVouchers;

    return (
        <div className="bg-primary text-textPrimary font-body min-h-screen pt-24 pb-20 selection:bg-accentGold selection:text-black transition-colors duration-300">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header kho voucher kiểu trang Shopee / Tiki cao cấp theo Ảnh demo 3 */}
                <div className="flex items-center justify-between pb-4 border-b border-borderColor mb-6">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold hover:text-accentGold transition-colors cursor-pointer"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span className="uppercase tracking-widest text-base sm:text-lg font-bold">KHO VOUCHER</span>
                    </button>
                    <div className="flex items-center gap-2 text-xs text-textSecondary">
                        <Ticket className="w-4 h-4 text-accentGold" />
                        <span>Tổng số: <strong className="text-textPrimary">{vouchers.length}</strong> ưu đãi</span>
                    </div>
                </div>

                {/* 2 Tab: Chưa lấy & Đã lấy */}
                <div className="flex border-b border-borderColor mb-8 bg-secondary/50 rounded-xl p-1">
                    <button
                        type="button"
                        onClick={() => setActiveTab("unclaimed")}
                        className={`flex-1 py-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                            activeTab === "unclaimed"
                                ? "bg-accentGold text-black shadow-sm"
                                : "text-textSecondary hover:text-textPrimary"
                        }`}
                    >
                        Chưa lấy ({unclaimedVouchers.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("claimed")}
                        className={`flex-1 py-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                            activeTab === "claimed"
                                ? "bg-accentGold text-black shadow-sm"
                                : "text-textSecondary hover:text-textPrimary"
                        }`}
                    >
                        Đã lấy ({claimedVouchers.length})
                    </button>
                </div>

                {/* Danh sách thẻ Voucher */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-32 rounded-xl bg-secondary border border-borderColor animate-pulse" />
                        ))}
                    </div>
                ) : currentList.length === 0 ? (
                    <div className="text-center py-16 rounded-2xl border border-dashed border-borderColor bg-secondary/30">
                        <Ticket className="w-12 h-12 mx-auto text-textMuted opacity-40 mb-3" />
                        <p className="text-base font-semibold text-textSecondary">
                            {activeTab === "unclaimed"
                                ? "Bạn đã lấy toàn bộ mã giảm giá hiện có!"
                                : "Chưa có mã giảm giá nào trong ví của bạn."}
                        </p>
                        <p className="text-xs text-textMuted mt-1">
                            {activeTab === "unclaimed"
                                ? 'Hãy chuyển sang tab "Đã lấy" để xem các mã bạn đang sở hữu.'
                                : 'Hãy chuyển sang tab "Chưa lấy" để thu thập thêm voucher ưu đãi nhé!'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentList.map((v) => {
                            const isDiscountPercent = v.discountType === "percentage" || v.discountType === "PERCENT";
                            const discountText = isDiscountPercent
                                ? `Giảm ${v.discountValue}%`
                                : `Giảm ${formatVND(v.discountValue)}`;
                            const maxDiscountVal = v.maxDiscount ?? v.maxDiscountAmount;
                            const minOrderVal = v.minOrderValue ?? v.minOrderAmount;
                            const maxDiscountText = maxDiscountVal
                                ? `tối đa ${formatVND(maxDiscountVal)}`
                                : "";
                            const minOrderText = minOrderVal && Number(minOrderVal) > 0
                                ? `Đơn tối thiểu ${formatVND(minOrderVal)}`
                                : "Mọi giá trị đơn hàng";

                            const isClaimed = claimedCodes.includes(v.voucherCode);

                            return (
                                <div
                                    key={v.voucherId || v.voucherCode}
                                    className="relative flex rounded-xl border border-borderColor bg-secondary overflow-hidden shadow-xs hover:border-accentGold/60 hover:shadow-md transition-all duration-300 group"
                                >
                                    {/* Cột màu thương hiệu bên trái (như Ảnh demo 3) */}
                                    <div className="w-24 sm:w-28 bg-gradient-to-br from-[#cca43b] to-[#9b7541] flex flex-col items-center justify-center p-3 text-black text-center shrink-0 relative">
                                        <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center mb-1">
                                            <Tag className="w-5 h-5 text-black" />
                                        </div>
                                        <span className="text-[10px] font-extrabold tracking-widest uppercase text-black/80">
                                            VELARO
                                        </span>
                                        <span className="text-[9px] font-bold text-black/90 uppercase mt-0.5">
                                            {v.scope === "targeted" ? "Độc quyền" : "Toàn sàn"}
                                        </span>

                                        {/* Răng cưa vé */}
                                        <div className="absolute right-0 top-0 bottom-0 w-1 flex flex-col justify-between py-1">
                                            {[...Array(6)].map((_, i) => (
                                                <div key={i} className="w-2 h-2 rounded-full bg-primary -mr-1" />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Nội dung thông tin voucher bên phải */}
                                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between min-w-0">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <span className="text-xs font-mono font-bold text-accentGold uppercase bg-accentGold/10 px-2 py-0.5 rounded border border-accentGold/20">
                                                    {v.voucherCode}
                                                </span>
                                                {v.scope === "targeted" && (
                                                    <span className="text-[10px] font-semibold text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">
                                                        Cá nhân
                                                    </span>
                                                )}
                                            </div>

                                            <h4 className="text-xs sm:text-sm font-bold text-textPrimary leading-snug line-clamp-1">
                                                {v.voucherName || `${discountText} ${maxDiscountText}`}
                                            </h4>

                                            <p className="text-[11px] text-textSecondary mt-0.5 line-clamp-1">
                                                {discountText} {maxDiscountText} • {minOrderText}
                                            </p>

                                            <div className="flex items-center gap-1 text-[10px] text-textMuted mt-1.5">
                                                <Clock className="w-3 h-3 text-accentGold" />
                                                <span>HSD: {formatDate(v.endDate)}</span>
                                            </div>
                                        </div>

                                        {/* Nút hành động */}
                                        <div className="mt-3 pt-2.5 border-t border-borderColor/50 flex items-center justify-between">
                                            <button
                                                type="button"
                                                onClick={() => handleCopyCode(v.voucherCode)}
                                                className="text-[11px] text-textSecondary hover:text-accentGold flex items-center gap-1 font-medium transition cursor-pointer"
                                                title="Sao chép mã"
                                            >
                                                {copiedCode === v.voucherCode ? (
                                                    <>
                                                        <Check className="w-3.5 h-3.5 text-green-500" />
                                                        <span className="text-green-500 font-bold">Đã chép</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3.5 h-3.5" />
                                                        <span>Sao chép</span>
                                                    </>
                                                )}
                                            </button>

                                            {activeTab === "unclaimed" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleClaimVoucher(v.voucherCode)}
                                                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-accentGold text-black hover:bg-accentHover transition-all shadow-xs cursor-pointer uppercase tracking-wider"
                                                >
                                                    Lấy mã
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => handleUseNow(v.voucherCode)}
                                                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-textPrimary text-primary hover:bg-accentGold hover:text-black transition-all shadow-xs cursor-pointer uppercase tracking-wider inline-flex items-center gap-1"
                                                >
                                                    <span>Dùng ngay</span>
                                                    <ExternalLink className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

