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
    const processedRef = React.useRef(false);

    useEffect(() => {
        const syncPayment = async () => {
            if (processedRef.current) return;
            
            const orderId = searchParams.get("orderId");
            
            // Nếu không có orderId, người dùng tự mở lại link hoặc refresh mất params
            if (!orderId) {
                setStatus("failed");
                setMessage("Không tìm thấy thông tin giao dịch trên URL. Vui lòng quay lại danh sách đơn hàng.");
                return;
            }

            processedRef.current = true;

            // Momo có thể trả về resultCode hoặc errorCode tùy phiên bản API
            const rawResultCode = searchParams.get("resultCode") || searchParams.get("errorCode");
            const finalResultCode = rawResultCode !== null ? rawResultCode : "0";
            
            const messageStr = searchParams.get("message") || "Giao dịch thành công";
            const amount = searchParams.get("amount") || 0;
            const transId = searchParams.get("transId") || "LOCAL_SIMULATION";

            // Gửi API cập nhật trạng thái ngay từ Frontend (Dành cho môi trường Local)
            try {
                await paymentService.syncMomoIpn({
                    orderId,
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
                toast.success("Thanh toán thành công cho đơn hàng " + orderId);
                // Tự động chuyển về trang danh sách đơn hàng sau 3 giây
                setTimeout(() => {
                    navigate(ROUTES.ORDERS);
                }, 3000);
            } else {
                setStatus("failed");
                setMessage(messageStr);
                toast.error("Giao dịch bị từ chối hoặc có lỗi xảy ra với " + orderId);
            }
        };

        syncPayment();
    }, [searchParams, navigate]);

    return (
        <div className="max-w-2xl mx-auto p-8 mt-10 bg-white rounded-xl shadow-md border border-gray-100 text-center">
            {status === "processing" && (
                <div className="py-10">
                    <h2 className="text-2xl font-bold text-gray-700">Đang xử lý kết quả...</h2>
                </div>
            )}

            {status === "success" && (
                <div className="py-10">
                    <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <h2 className="text-3xl font-bold text-green-600 mb-2">Thanh toán thành công!</h2>
                    <p className="text-gray-600 mb-6">{message}</p>
                    <button onClick={() => navigate(ROUTES.ORDERS)} className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700">Xem đơn hàng</button>
                </div>
            )}

            {status === "failed" && (
                <div className="py-10">
                    <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </div>
                    <h2 className="text-3xl font-bold text-red-600 mb-2">Thanh toán thất bại!</h2>
                    <p className="text-gray-600 mb-6">{message}</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => navigate(ROUTES.CUSTOMER_CHECKOUT)} className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">Thử lại</button>
                        <button onClick={() => navigate(ROUTES.HOME)} className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700">Về trang chủ</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentReturnPage;
