import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ROUTES } from "../../constants/routes";
import paymentService from "../../services/paymentService";
import vnpayLogo from "../../assets/images/vnpay_logo.svg";
import { getPaymentToastId, markRecentPaymentToast } from "../../utils/paymentToast";

const PaymentReturnPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState("processing");
    const [message, setMessage] = useState("");
    const [orderCode, setOrderCode] = useState("");
    const [transactionDetails, setTransactionDetails] = useState(null);
    const [countdown, setCountdown] = useState(3);
    const processedRef = React.useRef(false);
    const syncPromiseRef = React.useRef(null);

    useEffect(() => {
        const syncPayment = async () => {
            if (processedRef.current) return;

            // Extract VNPay params or fallback params
            const vnpTxnRef = searchParams.get("vnp_TxnRef") || searchParams.get("orderId");
            const vnpResponseCode = searchParams.get("vnp_ResponseCode") || searchParams.get("resultCode") || "99";
            const vnpTransactionNo = searchParams.get("vnp_TransactionNo") || ("VNPAY_" + Date.now());
            const vnpBankCode = searchParams.get("vnp_BankCode") || "NCB";
            const rawAmount = searchParams.get("vnp_Amount") || searchParams.get("amount") || "0";
            const vnpOrderInfo = searchParams.get("vnp_OrderInfo") || "";

            if (!vnpTxnRef) {
                setStatus("failed");
                setMessage("Không tìm thấy thông tin đơn hàng trên URL thanh toán.");
                return;
            }

            // Strip timestamp suffix if present (e.g. ORD-12345-1718000000000)
            let cleanOrderId = vnpTxnRef;
            if (cleanOrderId.includes("-")) {
                const parts = cleanOrderId.split("-");
                if (parts.length > 1 && /^\d{13}$/.test(parts[parts.length - 1])) {
                    cleanOrderId = parts.slice(0, parts.length - 1).join("-");
                }
            }
            setOrderCode(cleanOrderId);

            processedRef.current = true;

            // Convert amount: if from VNPay it was multiplied by 100
            let displayAmount = parseInt(rawAmount);
            if (searchParams.get("vnp_Amount")) {
                displayAmount = Math.round(displayAmount / 100);
            }

            setTransactionDetails({
                bankCode: vnpBankCode,
                transactionNo: vnpTransactionNo,
                amount: displayAmount,
                orderInfo: vnpOrderInfo
            });

            // Prepare params for verification with backend
            const payload = {};
            for (const [key, val] of searchParams.entries()) {
                payload[key] = val;
            }
            // Keep original vnp_TxnRef intact for hash signature verification
            payload.vnp_TxnRef = vnpTxnRef;
            payload.vnp_ResponseCode = vnpResponseCode;
            payload.vnp_TransactionNo = vnpTransactionNo;
            payload.vnp_Amount = rawAmount;

            if (vnpResponseCode === "00") {
                setStatus("success");
                setMessage("Giao dịch thanh toán VNPAY đã được ghi nhận thành công!");
                markRecentPaymentToast(cleanOrderId);
                toast.success("Thanh toán thành công đơn hàng " + cleanOrderId, {
                    toastId: getPaymentToastId(cleanOrderId),
                });

                // Start backend verification
                const syncPromise = paymentService.verifyVnPayPayment(payload);
                syncPromiseRef.current = syncPromise;

                // Wait for backend confirmation with 3s timeout before redirect countdown
                try {
                    await Promise.race([
                        syncPromise,
                        new Promise((resolve) => setTimeout(resolve, 3000))
                    ]);
                } catch (err) {
                    console.error("Không thể đồng bộ trạng thái VNPAY với backend:", err);
                }

                // Start countdown after server sync
                let count = 3;
                setCountdown(count);
                const timer = setInterval(() => {
                    count -= 1;
                    setCountdown(count);
                    if (count <= 0) {
                        clearInterval(timer);
                        navigate(ROUTES.ORDERS, { state: { justPaidOrderCode: cleanOrderId } });
                    }
                }, 1000);
            } else {
                setStatus("failed");
                const failReason = vnpResponseCode === "24" 
                    ? "Giao dịch đã bị khách hàng hủy bỏ trên cổng VNPAY." 
                    : (vnpResponseCode === "11" 
                        ? "Giao dịch đã hết hạn chờ thanh toán." 
                        : "Giao dịch qua VNPAY không thành công hoặc bị từ chối.");
                setMessage(failReason);
                markRecentPaymentToast(cleanOrderId);
                toast.error("Thanh toán chưa hoàn tất cho đơn " + cleanOrderId, {
                    toastId: getPaymentToastId(cleanOrderId),
                });
            }
        };

        syncPayment();
    }, [searchParams, navigate]);

    const handleViewOrders = async () => {
        if (syncPromiseRef.current) {
            try {
                await Promise.race([
                    syncPromiseRef.current,
                    new Promise((resolve) => setTimeout(resolve, 2000))
                ]);
            } catch (err) {
                // ignore
            }
        }
        navigate(ROUTES.ORDERS, { state: { justPaidOrderCode: orderCode } });
    };

    return (
        <div className="min-h-screen bg-[#FBF9F5] dark:bg-primary py-12 px-4 transition-colors duration-300 flex items-center justify-center">
            <div className="max-w-lg w-full bg-white dark:bg-secondary rounded-2xl shadow-xl border border-gray-200 dark:border-borderColor p-8 text-center transition-colors duration-300">
                <div className="flex justify-center mb-4">
                    <img src={vnpayLogo} alt="VNPAY" className="h-10 w-28 object-contain" />
                </div>

                {status === "processing" && (
                    <div className="py-8 space-y-4">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <h2 className="text-xl font-bold text-gray-800 dark:text-textPrimary">Đang xác thực giao dịch VNPAY...</h2>
                        <p className="text-sm text-gray-500 dark:text-textSecondary">Hệ thống đang kiểm tra chữ ký và cập nhật trạng thái đơn hàng.</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="py-4 space-y-5">
                        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-200 dark:border-emerald-800 shadow-lg shadow-emerald-500/20">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-textPrimary">Thanh toán VNPAY thành công!</h2>
                            <p className="text-sm text-gray-600 dark:text-textSecondary mt-1">{message}</p>
                        </div>

                        {transactionDetails && (
                            <div className="bg-gray-50 dark:bg-tertiary p-4 rounded-xl text-left text-xs space-y-2 border border-gray-200 dark:border-borderColor">
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-textSecondary">Mã đơn hàng:</span>
                                    <span className="font-bold text-gray-800 dark:text-textPrimary">{orderCode}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-textSecondary">Mã giao dịch VNPAY:</span>
                                    <span className="font-semibold text-gray-800 dark:text-textPrimary">{transactionDetails.transactionNo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-textSecondary">Ngân hàng thanh toán:</span>
                                    <span className="font-bold text-blue-600">{transactionDetails.bankCode}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-textSecondary">Số tiền:</span>
                                    <span className="font-bold text-emerald-600 text-sm">{transactionDetails.amount.toLocaleString()} VNĐ</span>
                                </div>
                            </div>
                        )}

                        <p className="text-xs text-accentGold font-medium">Tự động chuyển về đơn hàng của bạn sau {countdown}s...</p>

                        <div className="pt-2 flex flex-col gap-3">
                            <button
                                onClick={handleViewOrders}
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
                    <div className="py-4 space-y-5">
                        <div className="w-20 h-20 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto border-2 border-red-200 dark:border-red-800 shadow-lg shadow-red-500/20">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-textPrimary">Thanh toán chưa hoàn tất</h2>
                            <p className="text-sm text-gray-600 dark:text-textSecondary mt-1">{message}</p>
                            {orderCode && (
                                <p className="text-xs text-gray-500 dark:text-textSecondary mt-2">Mã đơn: <span className="font-semibold">{orderCode}</span></p>
                            )}
                        </div>
                        <div className="pt-2 flex gap-3 justify-center">
                            <button
                                onClick={() => navigate(ROUTES.CHECKOUT)}
                                className="flex-1 py-3 bg-gray-900 dark:bg-tertiary text-white dark:text-textPrimary hover:bg-gray-800 font-bold uppercase tracking-wider text-xs rounded-xl border border-gray-700 dark:border-borderColor transition-all"
                            >
                                Đặt lại đơn mới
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
