// File: src/pages/staff/Dashboard.jsx
import { useState, useEffect, useRef } from "react";

const statusInfo = (status) => {
    if (!status) return { label: "Không xác định", color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
    const s = status.toLowerCase();
    switch (s) {
        case "pending": return { label: "Chờ xử lý", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "processing": return { label: "Đang xử lý", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" };
        case "paid": return { label: "Đã thanh toán", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" };
        case "confirmed": return { label: "Đã xác nhận", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" };
        case "shipping": return { label: "Đang giao hàng", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
        case "delivered":
        case "completed": return { label: "Hoàn thành", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
        case "cancelled": return { label: "Đã hủy", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        default: return { label: status, color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
    }
};

const ticketStatusInfo = (status) => {
    switch (status) {
        case "OPEN": return { label: "Đang mở", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        case "IN_PROGRESS": return { label: "Đang xử lý", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "CLOSED": return { label: "Đã đóng", color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
        default: return { label: status || "—", color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
    }
};

const formatPrice = (price) =>
    price ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price) : "";

const formatDate = (dt) =>
    dt ? new Date(dt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export default function StaffDashboard() {
    const [orders, setOrders] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetail, setOrderDetail] = useState(null);
    const [tab, setTab] = useState("orders");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    // Support ticket thread state
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [ticketDetail, setTicketDetail] = useState(null);
    const [loadingTicketDetail, setLoadingTicketDetail] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [sendingReply, setSendingReply] = useState(false);
    const [replyImage, setReplyImage] = useState(null);
    const [replyImagePreview, setReplyImagePreview] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const threadEndRef = useRef(null);
    const replyFileInputRef = useRef(null);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    const loadOrders = () => {
        fetch(`${API_BASE_URL}/orders/manager/all`, { headers })
            .then((r) => {
                if (r.status === 401 || r.status === 403) {
                    localStorage.clear();
                    window.location.href = "/login";
                    return [];
                }
                return r.json();
            })
            .then(data => {
                if (Array.isArray(data)) setOrders(data);
                else setOrders([]);
            })
            .catch(console.error);
    };

    useEffect(() => {
        loadOrders();
        const intervalId = setInterval(loadOrders, 5000);
        return () => clearInterval(intervalId);
    }, []);

    const loadTickets = () => {
        fetch(`${API_BASE_URL}/support/tickets`, { headers })
            .then((r) => {
                if (r.status === 401 || r.status === 403) {
                    return [];
                }
                return r.json();
            })
            .then(data => {
                if (Array.isArray(data)) setTickets(data);
                else setTickets([]);
            })
            .catch(console.error);
    };

    useEffect(() => {
        loadTickets();
        const intervalId = setInterval(loadTickets, 5000);
        return () => clearInterval(intervalId);
    }, []);

    const openDetail = async (orderId) => {
        setSelectedOrder(orderId);
        setLoadingDetail(true);
        setOrderDetail(null);
        try {
            const r = await fetch(`${API_BASE_URL}/orders/${orderId}`, { headers });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                throw new Error(err.message || `Lỗi ${r.status} khi tải chi tiết đơn`);
            }
            const data = await r.json();
            setOrderDetail(data);
        } catch (e) {
            console.error(e);
            alert(e.message || "Không tải được chi tiết đơn hàng");
        } finally {
            setLoadingDetail(false);
        }
    };

    const updateStatus = async (orderId, status) => {
        setUpdatingStatus(true);
        try {
            await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
                method: "PUT",
                headers,
                body: JSON.stringify({ status }),
            });
            setOrders((prev) => prev.map((o) => o.orderId === orderId ? { ...o, orderStatus: status } : o));
            if (orderDetail?.orderId === orderId) {
                setOrderDetail((prev) => ({ ...prev, orderStatus: status }));
            }
        } catch (e) {
            console.error(e);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handlePushToGHN = async (orderId) => {
        setUpdatingStatus(true);
        try {
            const { toast } = await import('react-toastify');
            toast.info(`Đang đẩy đơn hàng lên GHN...`);

            const res = await fetch(`${API_BASE_URL}/shipment/push-to-ghn/${orderId}`, {
                method: "POST",
                headers
            });
            // Handle both JSON and non-JSON responses
            const text = await res.text();
            let data;
            try { data = JSON.parse(text); } catch { data = { message: text }; }

            if (!res.ok) {
                throw new Error(data.message || 'Lỗi khi giao cho GHN');
            }
            toast.success(`Tạo đơn GHN thành công! Mã VĐ: ${data.trackingCode}`);
            openDetail(orderId);
            // Update state safely
            fetch(`${API_BASE_URL}/orders/manager/all`, { headers })
                .then(r => r.json())
                .then(setOrders)
                .catch(console.error);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message || 'Lỗi khi giao cho GHN');
        } finally {
            setUpdatingStatus(false);
        }
    };

    const openTicketDetail = async (ticketId) => {
        setSelectedTicketId(ticketId);
        setLoadingTicketDetail(true);
        setTicketDetail(null);
        try {
            const r = await fetch(`${API_BASE_URL}/support/tickets/${ticketId}/detail`, { headers });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                throw new Error(err.message || `Lỗi ${r.status} khi tải chi tiết yêu cầu`);
            }
            setTicketDetail(await r.json());
        } catch (e) {
            console.error(e);
            alert(e.message || "Không tải được chi tiết yêu cầu hỗ trợ");
        } finally {
            setLoadingTicketDetail(false);
        }
    };

    useEffect(() => {
        threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [ticketDetail?.messages]);

    const updateTicketStatus = async (ticketId, status) => {
        await fetch(`${API_BASE_URL}/support/tickets/${ticketId}/status`, {
            method: "PUT",
            headers,
            body: JSON.stringify({ status }),
        });
        setTickets((prev) => prev.map((t) => t.ticketId === ticketId ? { ...t, status } : t));
        if (ticketDetail?.ticketId === ticketId) {
            setTicketDetail((prev) => ({ ...prev, status }));
        }
    };

    const handleReplyImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setReplyImage(file);
        setReplyImagePreview(URL.createObjectURL(file));
    };

    const removeReplyImage = () => {
        setReplyImage(null);
        setReplyImagePreview(null);
        if (replyFileInputRef.current) replyFileInputRef.current.value = "";
    };

    const sendReply = async () => {
        if ((!replyText.trim() && !replyImage) || !ticketDetail) return;
        setSendingReply(true);
        try {
            let imageUrl = null;
            if (replyImage) {
                setUploadingImage(true);
                const formData = new FormData();
                formData.append("file", replyImage);
                const uploadRes = await fetch(`${API_BASE_URL}/support/upload`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData,
                });
                if (!uploadRes.ok) throw new Error("Tải ảnh lên thất bại");
                const uploadData = await uploadRes.json();
                imageUrl = uploadData.imageUrl;
                setUploadingImage(false);
            }

            const r = await fetch(`${API_BASE_URL}/support/tickets/${ticketDetail.ticketId}/reply`, {
                method: "POST",
                headers,
                body: JSON.stringify({ reply: replyText, imageUrl }),
            });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                throw new Error(err.message || "Gửi phản hồi thất bại");
            }
            setReplyText("");
            removeReplyImage();
            await openTicketDetail(ticketDetail.ticketId);
            loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setSendingReply(false);
            setUploadingImage(false);
        }
    };

    const filteredOrders = statusFilter === "all"
        ? orders
        : orders.filter((o) => o.orderStatus?.toLowerCase() === statusFilter);

    const openTickets = tickets.filter((t) => t.status === "OPEN").length;

    const [ticketStatusFilter, setTicketStatusFilter] = useState("all");

    return (
        <div className="min-h-screen bg-[#050505] p-6 text-gray-200">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-white tracking-wide">Staff Dashboard</h1>
                    <p className="text-sm text-gray-300 mt-2">Quản lý đơn hàng và yêu cầu hỗ trợ</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: "Tổng đơn", value: orders.length, color: "text-white" },
                        { label: "Chờ xác nhận", value: orders.filter(o => ["pending", "paid"].includes(o.orderStatus?.toLowerCase())).length, color: "text-yellow-500" },
                        { label: "Đang giao", value: orders.filter(o => o.orderStatus?.toLowerCase() === "shipping").length, color: "text-purple-400" },
                        { label: "Ticket chưa xử lý", value: openTickets, color: "text-red-400" },
                    ].map((s) => (
                        <div key={s.label} className="bg-[#111] rounded-xl border border-gray-800 p-4">
                            <p className="text-xs text-gray-400">{s.label}</p>
                            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => setTab("orders")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "orders" ? "bg-white text-black" : "bg-[#111] border border-gray-800 text-gray-400 hover:bg-[#1a1a1a] hover:text-gray-200"}`}
                    >
                        Đơn hàng
                    </button>
                    <button
                        onClick={() => setTab("support")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition relative ${tab === "support" ? "bg-white text-black" : "bg-[#111] border border-gray-800 text-gray-400 hover:bg-[#1a1a1a] hover:text-gray-200"}`}
                    >
                        Yêu cầu hỗ trợ
                        {openTickets > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                                {openTickets}
                            </span>
                        )}
                    </button>
                </div>

                {/* Tab: Orders */}
                {tab === "orders" && (
                    <div className="flex gap-4">
                        <div className="flex-1 bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
                            <div className="flex gap-2 p-3 border-b border-gray-800 overflow-x-auto">
                                {["all", "pending", "paid", "confirmed", "shipping", "delivered", "cancelled"].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setStatusFilter(s)}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${statusFilter === s ? "bg-white text-black" : "bg-[#1a1a1a] text-gray-400 border border-gray-800 hover:bg-gray-800"}`}
                                    >
                                        {s === "all" ? "Tất cả" : statusInfo(s).label}
                                    </button>
                                ))}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-[#1a1a1a] text-xs text-gray-400 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Mã đơn</th>
                                            <th className="px-4 py-3 text-left">Ngày tạo</th>
                                            <th className="px-4 py-3 text-left">Tổng tiền</th>
                                            <th className="px-4 py-3 text-left">Trạng thái</th>
                                            <th className="px-4 py-3 text-left">Thanh toán</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {filteredOrders.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">Không có đơn hàng</td>
                                            </tr>
                                        )}
                                        {filteredOrders.map((o) => (
                                            <tr
                                                key={o.orderId}
                                                onClick={() => openDetail(o.orderId)}
                                                className={`cursor-pointer hover:bg-[#1a1a1a] transition ${selectedOrder === o.orderId ? "bg-[#1a1a1a]" : ""}`}
                                            >
                                                <td className="px-4 py-3 font-mono font-medium text-gray-200">{o.orderCode}</td>
                                                <td className="px-4 py-3 text-gray-400">{formatDate(o.createdAt)}</td>
                                                <td className="px-4 py-3 font-medium text-gray-200">{formatPrice(o.totalAmount)}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-0.5 rounded-md border text-xs font-medium ${statusInfo(o.orderStatus).color}`}>
                                                        {statusInfo(o.orderStatus).label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-gray-400 capitalize">{o.paymentMethod}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {selectedOrder && (
                            <div className="w-80 bg-[#111] rounded-xl border border-gray-800 p-4 flex flex-col gap-4 self-start sticky top-6">
                                {loadingDetail ? (
                                    <p className="text-sm text-gray-500 text-center py-8">Đang tải...</p>
                                ) : orderDetail ? (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-gray-200">#{orderDetail.orderCode}</h3>
                                            <button onClick={() => { setSelectedOrder(null); setOrderDetail(null); }} className="text-gray-500 hover:text-gray-300 text-xs">✕ Đóng</button>
                                        </div>
                                        <div className="text-xs space-y-1">
                                            <p className="font-medium text-gray-300 mb-1">Khách hàng</p>
                                            <p className="text-gray-400">{orderDetail.customerName}</p>
                                            <p className="text-gray-400">{orderDetail.customerPhone}</p>
                                            <p className="text-gray-400">{orderDetail.customerAddress}</p>
                                        </div>
                                        <div className="text-xs space-y-2">
                                            <p className="font-medium text-gray-300">Sản phẩm (đóng gói)</p>
                                            {orderDetail.items?.map((item, i) => (
                                                <div key={i} className="flex gap-2 bg-[#1a1a1a] border border-gray-800 rounded-lg p-2">
                                                    {item.imageUrl && (
                                                        <img
                                                            src={item.imageUrl}
                                                            alt={item.productName}
                                                            className="w-10 h-10 rounded object-cover border border-gray-800 flex-shrink-0"
                                                        />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between gap-2">
                                                            <span className="text-gray-200 font-medium line-clamp-2">{item.productName}</span>
                                                            <span className="text-gray-200 font-medium whitespace-nowrap">{formatPrice(item.unitPrice)}</span>
                                                        </div>
                                                        <div className="flex flex-wrap gap-1 mt-1">
                                                            {item.color && (
                                                                <span className="px-1.5 py-0.5 rounded bg-[#111] border border-gray-700 text-gray-400 text-[10px]">
                                                                    Màu: {item.color}
                                                                </span>
                                                            )}
                                                            {item.size && (
                                                                <span className="px-1.5 py-0.5 rounded bg-[#111] border border-gray-700 text-gray-400 text-[10px]">
                                                                    Size: {item.size}
                                                                </span>
                                                            )}
                                                            <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-medium">
                                                                SL: {item.quantity}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="text-xs border-t border-gray-800 pt-3 space-y-1">
                                            <div className="flex justify-between text-gray-400">
                                                <span>Phí ship</span>
                                                <span>{formatPrice(orderDetail.shippingFee)}</span>
                                            </div>
                                            <div className="flex justify-between font-semibold text-gray-200">
                                                <span>Tổng</span>
                                                <span>{formatPrice(orderDetail.totalAmount)}</span>
                                            </div>
                                        </div>
                                        {orderDetail.trackingCode && (
                                            <div className="text-xs bg-[#1a1a1a] rounded-lg p-2">
                                                <p className="text-gray-400">Mã tracking</p>
                                                <p className="font-mono font-medium text-gray-200">{orderDetail.trackingCode}</p>
                                            </div>
                                        )}
                                        {/* ========== ACTION PANEL ========== */}
                                        {(() => {
                                            const st = orderDetail.orderStatus?.toLowerCase();
                                            const hasTracking = !!orderDetail.trackingCode;
                                            const isTerminal = ['delivered', 'completed', 'cancelled', 'returned'].includes(st);
                                            const isShipping = st === 'shipping';

                                            if (isTerminal) return null;

                                            return (
                                                <div className="space-y-2">
                                                    <p className="text-xs font-medium text-gray-300">Cập nhật trạng thái</p>

                                                    {/* Bước 1: pending / paid → Xác nhận đơn (set processing) */}
                                                    {(st === 'pending' || st === 'paid') && (
                                                        <>
                                                            <button
                                                                disabled={updatingStatus}
                                                                onClick={() => updateStatus(orderDetail.orderId, 'confirmed')}
                                                                className="w-full px-2 py-2 rounded-lg text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition"
                                                            >
                                                                ✓ Xác nhận đơn & chuẩn bị hàng
                                                            </button>
                                                            <button
                                                                disabled={updatingStatus}
                                                                onClick={() => updateStatus(orderDetail.orderId, 'cancelled')}
                                                                className="w-full px-2 py-2 rounded-lg text-xs font-medium border border-red-700/40 text-red-400 hover:bg-red-500/10 transition"
                                                            >
                                                                × Hủy đơn
                                                            </button>
                                                        </>
                                                    )}

                                                    {/* Bước 2: processing / confirmed → Giao cho GHN */}
                                                    {(st === 'processing' || st === 'confirmed') && !hasTracking && (
                                                        <>
                                                            <button
                                                                onClick={() => handlePushToGHN(orderDetail.orderId)}
                                                                disabled={updatingStatus}
                                                                className="w-full px-2 py-2 rounded-lg text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 transition shadow-lg"
                                                            >
                                                                🚚 Giao cho GHN
                                                            </button>
                                                            <button
                                                                disabled={updatingStatus}
                                                                onClick={() => updateStatus(orderDetail.orderId, 'cancelled')}
                                                                className="w-full px-2 py-2 rounded-lg text-xs font-medium border border-red-700/40 text-red-400 hover:bg-red-500/10 transition"
                                                            >
                                                                × Hủy đơn
                                                            </button>
                                                        </>
                                                    )}

                                                    {/* Bước 3: Đã có tracking hoặc Đang giao hàng */}
                                                    {(isShipping || hasTracking) && (
                                                        <div className="flex flex-col gap-2">
                                                            <p className="text-xs text-purple-400 bg-purple-500/10 border border-purple-500/20 rounded-lg p-2 text-center">
                                                                Đang giao hàng
                                                            </p>
                                                            <button
                                                                disabled={updatingStatus}
                                                                onClick={async () => {
                                                                    try {
                                                                        setUpdatingStatus(true);
                                                                        const { toast } = await import('react-toastify');
                                                                        const m = await import('../../services/shipmentService');
                                                                        await m.shipmentService.mockWebhook(orderDetail.trackingCode, 'delivered');
                                                                        toast.success('Cập nhật trạng thái: Đã giao hàng!');

                                                                        // reload the orders
                                                                        fetch(`${API_BASE_URL}/orders/manager/all`, { headers })
                                                                            .then(r => r.json())
                                                                            .then(setOrders)
                                                                            .catch(console.error);

                                                                        // Tải lại chi tiết đơn
                                                                        openDetail(orderDetail.orderId);
                                                                    } catch (e) {
                                                                        console.error(e);
                                                                        const { toast } = await import('react-toastify');
                                                                        toast.error('Lỗi khi cập nhật trạng thái giao hàng');
                                                                    } finally {
                                                                        setUpdatingStatus(false);
                                                                    }
                                                                }}
                                                                className="w-full px-2 py-2 rounded-lg text-xs font-medium border border-emerald-700/40 text-emerald-400 hover:bg-emerald-500/10 transition"
                                                            >
                                                                Xác nhận Giao thành công
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </>
                                ) : null}
                            </div>
                        )}
                    </div>
                )}

                {/* Tab: Support — layout 2 cột: list + chat thread */}
                {tab === "support" && (

                    <div className="flex gap-4">
                        {/* List ticket */}
                        <div className="w-80 flex-shrink-0 bg-[#111] rounded-xl border border-gray-800 overflow-hidden self-start">
                            <div className="flex gap-1 p-2 border-b border-gray-800 bg-[#1a1a1a]">
                                {["ALL", "OPEN", "IN_PROGRESS", "CLOSED"].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setTicketStatusFilter(s)}
                                        className={`flex-1 py-1 text-[10px] rounded transition ${ticketStatusFilter === s ? "bg-amber-500 text-neutral-900 font-medium" : "text-gray-500 hover:text-gray-300"}`}
                                    >
                                        {s === "ALL" ? "Tất cả" : s === "OPEN" ? "Chưa Giải Quyết" : s === "IN_PROGRESS" ? "Đang Xử lý" : "Đã Đóng"}
                                    </button>
                                ))}
                            </div>

                            {tickets.length === 0 ? (
                                <p className="text-center text-gray-500 py-12 text-sm px-4">Không có yêu cầu hỗ trợ nào</p>
                            ) : (
                                <div className="divide-y divide-gray-800 max-h-[75vh] overflow-y-auto">
                                    {/* THÊM .filter VÀO ĐÂY */}
                                    {tickets
                                        .filter(t => ticketStatusFilter === "ALL" || t.status === ticketStatusFilter)
                                        .map((t) => (
                                            <button
                                                key={t.ticketId}
                                                onClick={() => openTicketDetail(t.ticketId)}
                                                className={`w-full text-left p-3 hover:bg-[#1a1a1a] transition ${selectedTicketId === t.ticketId ? "bg-[#1a1a1a]" : ""}`}
                                            >
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${ticketStatusInfo(t.status).color}`}>
                                                        {ticketStatusInfo(t.status).label}
                                                    </span>
                                                    <span className="text-[10px] text-gray-500">{formatDate(t.createdAt)}</span>
                                                </div>
                                                <p className="text-sm font-medium text-gray-200 line-clamp-1">{t.title}</p>
                                                <p className="text-[11px] text-gray-500 mt-0.5">{t.customerName}</p>
                                                <p className="text-[11px] mt-1">
                                                    {t.lastStaffName ? (
                                                        <span className="text-amber-400">Đang hỗ trợ: {t.lastStaffName}</span>
                                                    ) : (
                                                        <span className="text-gray-600">Chưa có nhân viên phụ trách</span>
                                                    )}
                                                </p>
                                            </button>
                                        ))}

                                    {/* THÊM THÔNG BÁO NẾU LỌC KHÔNG CÓ KẾT QUẢ */}
                                    {tickets.filter(t => ticketStatusFilter === "ALL" || t.status === ticketStatusFilter).length === 0 && (
                                        <p className="text-center text-gray-500 py-4 text-xs">Không có yêu cầu nào ở trạng thái này</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Chi tiết + thread */}
                <div className="flex-1 bg-[#111] rounded-xl border border-gray-800 flex flex-col min-h-[75vh]">
                    {!selectedTicketId ? (
                        <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                            Chọn một yêu cầu để xem chi tiết
                        </div>
                    ) : loadingTicketDetail ? (
                        <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                            Đang tải...
                        </div>
                    ) : ticketDetail ? (
                        <>
                            <div className="p-4 border-b border-gray-800">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="font-semibold text-gray-200">{ticketDetail.title}</h3>
                                    <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${ticketStatusInfo(ticketDetail.status).color}`}>
                                        {ticketStatusInfo(ticketDetail.status).label}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500">
                                    {ticketDetail.customerName} · {ticketDetail.customerEmail}
                                    {ticketDetail.orderCode && <> · #{ticketDetail.orderCode}</>}
                                </p>
                                <p className="text-xs mt-1">
                                    {ticketDetail.lastStaffName ? (
                                        <span className="text-amber-400">Nhân viên đang/đã hỗ trợ: {ticketDetail.lastStaffName}</span>
                                    ) : (
                                        <span className="text-gray-500">Chưa có nhân viên phụ trách</span>
                                    )}
                                </p>
                                <div className="flex gap-2 mt-3">
                                    {["OPEN", "IN_PROGRESS", "CLOSED"].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => updateTicketStatus(ticketDetail.ticketId, s)}
                                            disabled={ticketDetail.status === s}
                                            className={`px-2 py-1 rounded text-xs font-medium transition disabled:opacity-40 ${ticketDetail.status === s ? "bg-white text-black" : "border border-gray-700 text-gray-400 hover:bg-[#1a1a1a]"}`}
                                        >
                                            {s === "OPEN" ? "Mở" : s === "IN_PROGRESS" ? "Đang xử lý" : "Đóng"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {ticketDetail.content && (
                                <div className="px-4 py-3 border-b border-gray-800 bg-[#0d0d0d]">
                                    <p className="text-xs font-medium text-gray-400 mb-1">Mô tả chi tiết</p>
                                    <p className="text-sm text-gray-200 whitespace-pre-wrap">{ticketDetail.content}</p>
                                    {ticketDetail.imageUrl && (
                                        <a href={ticketDetail.imageUrl} target="_blank" rel="noreferrer" className="text-xs text-amber-500 hover:underline mt-2 block">
                                            Xem ảnh đính kèm
                                        </a>
                                    )}
                                </div>
                            )}

                            {/* Thread */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {ticketDetail.messages?.map((m) => (
                                    <div key={m.messageId} className={`flex ${m.senderType === "STAFF" ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${m.senderType === "STAFF"
                                            ? "bg-amber-500 text-neutral-900"
                                            : "bg-[#1a1a1a] border border-gray-800 text-gray-200"
                                            }`}>
                                            <p className={`text-[10px] font-medium mb-1 ${m.senderType === "STAFF" ? "text-neutral-800" : "text-gray-400"}`}>
                                                {m.senderType === "STAFF" ? m.senderName : ticketDetail.customerName}
                                            </p>
                                            {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
                                            {m.imageUrl && (
                                                <a href={m.imageUrl} target="_blank" rel="noreferrer" className="block mt-1.5">
                                                    <img
                                                        src={m.imageUrl}
                                                        alt="attachment"
                                                        className="max-w-full max-h-48 rounded-lg border border-black/10 object-cover"
                                                    />
                                                </a>
                                            )}
                                            <p className={`text-[10px] mt-1 ${m.senderType === "STAFF" ? "text-neutral-700" : "text-gray-500"}`}>
                                                {formatDate(m.createdAt)}
                                            </p>
                                        </div>
<<<<<<< Updated upstream
                                    )}

                                    {/* Thread */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                        {ticketDetail.messages?.map((m) => (
                                            <div key={m.messageId} className={`flex ${m.senderType === "STAFF" ? "justify-end" : "justify-start"}`}>
                                                <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${m.senderType === "STAFF"
                                                    ? "bg-[#1a1710] border border-[#d4af37]/30 text-gray-200"
                                                    : "bg-[#1a1a1a] border border-gray-800 text-gray-200"
                                                    }`}>
                                                    <p className={`text-[10px] font-medium mb-1 ${m.senderType === "STAFF" ? "text-[#d4af37]" : "text-gray-400"}`}>
                                                        {m.senderType === "STAFF" ? m.senderName : ticketDetail.customerName}
                                                    </p>
                                                    {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
                                                    {m.imageUrl && (
                                                        <a href={m.imageUrl} target="_blank" rel="noreferrer" className="block mt-1.5">
                                                            <img
                                                                src={m.imageUrl}
                                                                alt="attachment"
                                                                className="max-w-full max-h-48 rounded-lg border border-black/10 object-cover"
                                                            />
                                                        </a>
                                                    )}
                                                    <p className="text-[10px] mt-1 text-gray-500">
                                                        {formatDate(m.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={threadEndRef} />
=======
>>>>>>> Stashed changes
                                    </div>
                                ))}
                                <div ref={threadEndRef} />
                            </div>

                            {/* Ô trả lời */}
                            <div className="p-4 border-t border-gray-800">
                                {ticketDetail.status === "CLOSED" ? (
                                    <p className="text-xs text-gray-500 text-center">Yêu cầu này đã đóng, không thể trả lời thêm.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {replyImagePreview && (
                                            <div className="relative inline-block">
                                                <img src={replyImagePreview} alt="preview" className="h-16 w-16 rounded-lg object-cover border border-gray-700" />
                                                <button
                                                    onClick={removeReplyImage}
                                                    className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                ref={replyFileInputRef}
                                                onChange={handleReplyImageSelect}
                                                className="hidden"
                                            />
                                            <button
                                                onClick={() => replyFileInputRef.current?.click()}
                                                className="flex items-center justify-center px-3 border border-gray-700 rounded-lg text-gray-400 hover:bg-[#1a1a1a] hover:text-amber-400 hover:border-gray-600 transition self-stretch"
                                                title="Đính kèm ảnh"
                                                type="button"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                                    <path d="M21 15l-5-5L5 21" />
                                                </svg>
                                            </button>
                                            <textarea
                                                rows={2}
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                placeholder="Nhập nội dung phản hồi cho khách..."
                                                className="flex-1 bg-[#1a1a1a] border border-gray-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-gray-500 text-gray-200 placeholder:text-gray-500"
                                            />
                                            <button
                                                onClick={sendReply}
                                                disabled={sendingReply || (!replyText.trim() && !replyImage)}
                                                className="px-4 py-2 bg-amber-500 text-neutral-900 rounded-lg text-xs font-medium disabled:opacity-40 self-end"
                                            >
                                                {uploadingImage ? "Đang tải ảnh..." : sendingReply ? "Đang gửi..." : "Gửi phản hồi"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : null}
                </div>
            </div>
                )}
        </div>
        </div >
    );
}