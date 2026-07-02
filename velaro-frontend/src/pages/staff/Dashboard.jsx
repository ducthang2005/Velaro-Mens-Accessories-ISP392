// File: src/pages/staff/Dashboard.jsx
import { useState, useEffect } from "react";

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

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    useEffect(() => {
        fetch("/api/orders/manager/all", { headers })
            .then((r) => r.json())
            .then(setOrders)
            .catch(console.error);
    }, []);

    useEffect(() => {
        fetch("/api/support/tickets", { headers })
            .then((r) => r.json())
            .then(setTickets)
            .catch(console.error);
    }, []);

    const openDetail = async (orderId) => {
        setSelectedOrder(orderId);
        setLoadingDetail(true);
        try {
            const r = await fetch(`/api/orders/${orderId}`, { headers });
            const data = await r.json();
            setOrderDetail(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingDetail(false);
        }
    };

    const updateStatus = async (orderId, status) => {
        setUpdatingStatus(true);
        try {
            await fetch(`/api/orders/${orderId}/status`, {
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

    const updateTicketStatus = async (ticketId, status) => {
        await fetch(`/api/support/tickets/${ticketId}/status`, {
            method: "PUT",
            headers,
            body: JSON.stringify({ status }),
        });
        setTickets((prev) => prev.map((t) => t.ticketId === ticketId ? { ...t, status } : t));
    };

    const filteredOrders = statusFilter === "all"
        ? orders
        : orders.filter((o) => o.orderStatus?.toLowerCase() === statusFilter);

    const openTickets = tickets.filter((t) => t.status === "OPEN").length;
    function ReplyBox({ ticketId, onReplied, headers }) {
        const [reply, setReply] = useState("");
        const [sending, setSending] = useState(false);

        const handleReply = async () => {
            if (!reply.trim()) return;
            setSending(true);
            try {
                await fetch(`/api/support/tickets/${ticketId}/reply`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ reply }),
                });
                onReplied(ticketId, reply);
                setReply("");
            } catch (e) {
                console.error(e);
            } finally {
                setSending(false);
            }
        };

        return (
            <div className="mt-3 flex gap-2">
                <textarea
                    rows={2}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Nhập nội dung phản hồi cho khách..."
                    className="flex-1 bg-[#1a1a1a] border border-gray-700 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:border-gray-500 text-gray-200 placeholder:text-gray-500"
                />
                <button
                    onClick={handleReply}
                    disabled={sending || !reply.trim()}
                    className="px-3 py-2 bg-amber-500 text-neutral-900 rounded-lg text-xs font-medium disabled:opacity-40 self-end"
                >
                    {sending ? "Đang gửi..." : "Gửi email"}
                </button>
            </div>
        );
    }
    return (
        <div className="min-h-screen bg-[#050505] p-6 text-gray-200">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500">Staff Dashboard</h1>
                    <p className="text-sm text-gray-400 mt-1">Quản lý đơn hàng và yêu cầu hỗ trợ</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: "Tổng đơn", value: orders.length, color: "text-white" },
                        { label: "Chờ xác nhận", value: orders.filter(o => o.orderStatus?.toLowerCase() === "pending").length, color: "text-yellow-500" },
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
                                {["all", "pending", "processing", "paid", "confirmed", "shipping", "delivered", "cancelled"].map((s) => (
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
                                            <p className="font-medium text-gray-300">Sản phẩm</p>
                                            {orderDetail.items?.map((item, i) => (
                                                <div key={i} className="flex justify-between">
                                                    <span className="text-gray-400 line-clamp-1 flex-1 mr-2">{item.productName} x{item.quantity}</span>
                                                    <span className="text-gray-200 font-medium whitespace-nowrap">{formatPrice(item.price)}</span>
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
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-gray-300">Cập nhật trạng thái</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {["confirmed", "shipping", "delivered", "cancelled"].map((s) => (
                                                    <button
                                                        key={s}
                                                        disabled={updatingStatus || orderDetail.orderStatus?.toLowerCase() === s}
                                                        onClick={() => updateStatus(orderDetail.orderId, s)}
                                                        className={`px-2 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-40 ${orderDetail.orderStatus?.toLowerCase() === s ? "bg-white text-black" : "border border-gray-700 text-gray-400 hover:bg-[#1a1a1a]"}`}
                                                    >
                                                        {statusInfo(s).label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : null}
                            </div>
                        )}
                    </div>
                )}

                {/* Tab: Support */}
                {tab === "support" && (
                    <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
                        {tickets.length === 0 ? (
                            <p className="text-center text-gray-500 py-12 text-sm">Không có yêu cầu hỗ trợ nào</p>
                        ) : (
                            <div className="divide-y divide-gray-800">
                                {tickets.map((t) => (
                                    <div key={t.ticketId} className="p-4 hover:bg-[#1a1a1a]">
                                        <div className="flex gap-3 items-start">
                                            <div className="flex-1 min-w-0">
                                                {/* Phần trạng thái và thông tin */}
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === "OPEN" ? "bg-red-500/10 text-red-400" :
                                                            t.status === "IN_PROGRESS" ? "bg-yellow-500/10 text-yellow-400" :
                                                                "bg-green-500/10 text-green-400"
                                                        }`}>{t.status}</span>
                                                    {t.orderCode && <span className="text-xs text-gray-500">#{t.orderCode}</span>}
                                                </div>
                                                <p className="text-sm font-medium text-gray-200">{t.title}</p>
                                                <p className="text-xs text-gray-400 mt-0.5">{t.content}</p>
                                                {t.imageUrl && (
                                                    <a href={t.imageUrl} target="_blank" rel="noreferrer"
                                                        className="text-xs text-amber-500 hover:underline mt-1 block">
                                                        Xem ảnh đính kèm
                                                    </a>
                                                )}
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {t.customerName} · {t.customerEmail} · {formatDate(t.createdAt)}
                                                </p>

                                                {/* Hiển thị phản hồi cũ nếu có */}
                                                {t.staffReply && (
                                                    <div className="mt-2 bg-[#1a1a1a] border border-gray-700 rounded-lg px-3 py-2">
                                                        <p className="text-xs font-medium text-gray-300 mb-0.5">Đã phản hồi:</p>
                                                        <p className="text-xs text-gray-400">{t.staffReply}</p>
                                                        <p className="text-xs text-gray-500 mt-0.5">{formatDate(t.repliedAt)}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Nút đổi trạng thái */}
                                            <div className="flex flex-col gap-1 flex-shrink-0">
                                                {["OPEN", "IN_PROGRESS", "CLOSED"].map((s) => (
                                                    <button
                                                        key={s}
                                                        onClick={() => updateTicketStatus(t.ticketId, s)}
                                                        disabled={t.status === s}
                                                        className={`px-2 py-1 rounded text-xs font-medium transition disabled:opacity-40 ${t.status === s ? "bg-white text-black" : "border border-gray-700 text-gray-400 hover:bg-[#1a1a1a]"
                                                            }`}
                                                    >
                                                        {s === "OPEN" ? "Mở" : s === "IN_PROGRESS" ? "Đang xử lý" : "Đóng"}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Reply box — chỉ hiện khi chưa có phản hồi */}
                                        {!t.staffReply && (
                                            <ReplyBox ticketId={t.ticketId} onReplied={(id, reply) => {
                                                setTickets((prev) => prev.map((tk) =>
                                                    tk.ticketId === id ? { ...tk, staffReply: reply, status: "CLOSED", repliedAt: new Date() } : tk
                                                ));
                                            }} headers={headers} />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}