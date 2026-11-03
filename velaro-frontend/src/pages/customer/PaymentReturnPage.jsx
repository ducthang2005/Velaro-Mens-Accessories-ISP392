import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ROUTES } from "../../constants/routes";
import paymentService from "../../services/paymentService";

const PaymentReturnPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState("processing");
    const [message, setMessage] = useState("");
    const [countdown, setCountdown] = useState(3);
    const processedRef = React.useRef(false);

    useEffect(() => {
        const syncPayment = async () => {
            if (processedRef.current) return;

            let rawOrderId = searchParams.get("orderId");

            if (!rawOrderId) {
                setStatus("failed");
                setMessage("Không tìm thấy thông tin đơn hàng trên URL. Vui lòng quay lại danh sách đơn hàng.");
                return;
            }

            // Tách timestamp suffix nếu là đơn thanh toán lại (ví dụ ORD-12345-1718000000000)
            let cleanOrderId = rawOrderId;
            if (cleanOrderId.includes("-")) {
                const parts = cleanOrderId.split("-");
                if (parts.length > 1 && /^\d{13}$/.test(parts[parts.length - 1])) {
                    cleanOrderId = parts.slice(0, parts.length - 1).join("-");
                }
            }

            processedRef.current = true;

            const rawResultCode = searchParams.get("resultCode") || searchParams.get("errorCode");
            const finalResultCode = rawResultCode !== null ? rawResultCode : "0";

            const messageStr = searchParams.get("message") || "Giao dịch thành công";
            const amount = searchParams.get("amount") || 0;
            const transId = searchParams.get("transId") || ("MOMO_SB_" + Date.now());

            // Đồng bộ trạng thái thanh toán ngay với backend
            try {
                await paymentService.syncMomoIpn({
                    orderId: cleanOrderId,
                    resultCode: parseInt(finalResultCode),
                    amount: parseInt(amount),
                    transId
                });
            } catch (err) {
                console.error("Không thể đồng bộ trạng thái thanh toán với hệ thống", err);
            }

            if (finalResultCode === "0") {
                setStatus("success");
                setMessage(messageStr);
                toast.success("Thanh toán thành công cho đơn hàng " + cleanOrderId);

                // Đếm ngược 3 giây chuyển hướng
                let count = 3;
                const timer = setInterval(() => {
                    count -= 1;
                    setCountdown(count);
                    if (count <= 0) {
                        clearInterval(timer);
                        navigate(ROUTES.ORDERS);
                    }
                }, 1000);
            } else {
                setStatus("failed");
                setMessage(messageStr || "Giao dịch bị từ chối hoặc đã bị hủy.");
                toast.error("Giao dịch chưa hoàn tất cho đơn hàng " + cleanOrderId);
            }
        };

        syncPayment();
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen bg-[#FBF9F5] dark:bg-primary py-12 px-4 transition-colors duration-300 flex items-center justify-center">
            <div className="max-w-lg w-full bg-white dark:bg-secondary rounded-2xl shadow-xl border border-gray-200 dark:border-borderColor p-8 text-center transition-colors duration-300">
                {status === "processing" && (
                    <div className="py-8 space-y-4">
                        <div className="w-16 h-16 border-4 border-accentGold border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-textPrimary">Đang xử lý kết quả thanh toán...</h2>
                        <p className="text-sm text-gray-500 dark:text-textSecondary">Vui lòng đợi trong giây lát, hệ thống đang đồng bộ dữ liệu.</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="py-6 space-y-5">
                        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-200 dark:border-emerald-800 shadow-lg shadow-emerald-500/20">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-textPrimary">Thanh toán thành công!</h2>
                            <p className="text-sm text-gray-600 dark:text-textSecondary mt-1">{message}</p>
                            <p className="text-xs text-accentGold font-medium mt-2">Tự động chuyển về danh sách đơn hàng sau {countdown}s...</p>
                        </div>
                        <div className="pt-2 flex flex-col gap-3">
                            <button
                                onClick={() => navigate(ROUTES.ORDERS)}
                                className="w-full py-3 bg-accentGold hover:bg-accentHover text-black font-bold uppercase tracking-wider text-xs rounded-xl shadow-lg transition-all"
                            >
                                Xem danh sách đơn hàng ngay
                            </button>
                            <button
                                onClick={() => navigate(ROUTES.HOME)}
                                className="w-full py-2.5 text-xs text-gray-500 hover:text-gray-900 dark:text-textSecondary dark:hover:text-textPrimary font-semibold transition-colors"
                            >
                                Về trang chủ
                            </button>
                        </div>
                    </div>
                )}

                {status === "failed" && (
                    <div className="py-6 space-y-5">
                        <div className="w-20 h-20 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto border-2 border-red-200 dark:border-red-800 shadow-lg shadow-red-500/20">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-textPrimary">Thanh toán chưa hoàn tất</h2>
                            <p className="text-sm text-gray-600 dark:text-textSecondary mt-1">{message}</p>
                        </div>
                        <div className="pt-2 flex gap-3 justify-center">
                            <button
                                onClick={() => navigate(ROUTES.CHECKOUT)}
                                className="flex-1 py-3 bg-gray-900 dark:bg-tertiary text-white dark:text-textPrimary hover:bg-gray-800 font-bold uppercase tracking-wider text-xs rounded-xl border border-gray-700 dark:border-borderColor transition-all"
                            >
                                Thử lại
                            </button>
                            <button
                                onClick={() => navigate(ROUTES.ORDERS)}
                                className="flex-1 py-3 bg-accentGold hover:bg-accentHover text-black font-bold uppercase tracking-wider text-xs rounded-xl transition-all"
                            >
                                Đơn hàng của tôi
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentReturnPage;
