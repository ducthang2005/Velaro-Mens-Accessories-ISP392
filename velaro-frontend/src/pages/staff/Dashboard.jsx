// File: src/pages/staff/Dashboard.jsx
import { useState, useEffect } from "react";

const STATUS_LABEL = {
    PENDING: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-700" },
    CONFIRMED: { label: "Đã xác nhận", color: "bg-blue-100 text-blue-700" },
    SHIPPING: { label: "Đang giao", color: "bg-purple-100 text-purple-700" },
    COMPLETED: { label: "Hoàn thành", color: "bg-green-100 text-green-700" },
    CANCELLED: { label: "Đã huỷ", color: "bg-red-100 text-red-700" },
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
    const [statusFilter, setStatusFilter] = useState("ALL");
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

    const filteredOrders = statusFilter === "ALL"
        ? orders
        : orders.filter((o) => o.orderStatus === statusFilter);

    const statusInfo = (status) => STATUS_LABEL[status] ?? { label: status, color: "bg-neutral-100 text-neutral-600" };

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
                        className="flex-1 border border-neutral-300 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:border-neutral-900 text-neutral-900 placeholder:text-neutral-400"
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
            <div className="mt-3 flex gap-2">
                <textarea
                    rows={2}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Nhập nội dung phản hồi cho khách..."
                    className="flex-1 border border-neutral-300 rounded-lg px-3 py-2 text-xs resize-none focus:outline-none focus:border-neutral-900 text-neutral-900 placeholder:text-neutral-400"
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
        <div className="min-h-screen bg-neutral-50 p-6">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-neutral-900">Staff Dashboard</h1>
                    <p className="text-sm text-neutral-500 mt-1">Quản lý đơn hàng và yêu cầu hỗ trợ</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: "Tổng đơn", value: orders.length, color: "text-neutral-900" },
                        { label: "Chờ xác nhận", value: orders.filter(o => o.orderStatus === "PENDING").length, color: "text-yellow-600" },
                        { label: "Đang giao", value: orders.filter(o => o.orderStatus === "SHIPPING").length, color: "text-purple-600" },
                        { label: "Ticket chưa xử lý", value: openTickets, color: "text-red-600" },
                    ].map((s) => (
                        <div key={s.label} className="bg-white rounded-xl border border-neutral-200 p-4">
                            <p className="text-xs text-neutral-500">{s.label}</p>
                            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => setTab("orders")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "orders" ? "bg-neutral-900 text-white" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50"}`}
                    >
                        Đơn hàng
                    </button>
                    <button
                        onClick={() => setTab("support")}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition relative ${tab === "support" ? "bg-neutral-900 text-white" : "bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50"}`}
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
                        <div className="flex-1 bg-white rounded-xl border border-neutral-200 overflow-hidden">
                            <div className="flex gap-2 p-3 border-b border-neutral-100 overflow-x-auto">
                                {["ALL", "PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setStatusFilter(s)}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${statusFilter === s ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
                                    >
                                        {s === "ALL" ? "Tất cả" : statusInfo(s).label}
                                    </button>
                                ))}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-neutral-50 text-xs text-neutral-500 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Mã đơn</th>
                                            <th className="px-4 py-3 text-left">Ngày tạo</th>
                                            <th className="px-4 py-3 text-left">Tổng tiền</th>
                                            <th className="px-4 py-3 text-left">Trạng thái</th>
                                            <th className="px-4 py-3 text-left">Thanh toán</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-100">
                                        {filteredOrders.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">Không có đơn hàng</td>
                                            </tr>
                                        )}
                                        {filteredOrders.map((o) => (
                                            <tr
                                                key={o.orderId}
                                                onClick={() => openDetail(o.orderId)}
                                                className={`cursor-pointer hover:bg-neutral-50 transition ${selectedOrder === o.orderId ? "bg-amber-50" : ""}`}
                                            >
                                                <td className="px-4 py-3 font-mono font-medium text-neutral-900">{o.orderCode}</td>
                                                <td className="px-4 py-3 text-neutral-500">{formatDate(o.createdAt)}</td>
                                                <td className="px-4 py-3 font-medium">{formatPrice(o.totalAmount)}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo(o.orderStatus).color}`}>
                                                        {statusInfo(o.orderStatus).label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-neutral-500 capitalize">{o.paymentMethod}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {selectedOrder && (
                            <div className="w-80 bg-white rounded-xl border border-neutral-200 p-4 flex flex-col gap-4 self-start sticky top-6">
                                {loadingDetail ? (
                                    <p className="text-sm text-neutral-400 text-center py-8">Đang tải...</p>
                                ) : orderDetail ? (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-neutral-900">#{orderDetail.orderCode}</h3>
                                            <button onClick={() => { setSelectedOrder(null); setOrderDetail(null); }} className="text-neutral-400 hover:text-neutral-600 text-xs">✕ Đóng</button>
                                        </div>
                                        <div className="text-xs space-y-1">
                                            <p className="font-medium text-neutral-700 mb-1">Khách hàng</p>
                                            <p className="text-neutral-600">{orderDetail.customerName}</p>
                                            <p className="text-neutral-500">{orderDetail.customerPhone}</p>
                                            <p className="text-neutral-500">{orderDetail.customerAddress}</p>
                                        </div>
                                        <div className="text-xs space-y-2">
                                            <p className="font-medium text-neutral-700">Sản phẩm</p>
                                            {orderDetail.items?.map((item, i) => (
                                                <div key={i} className="flex justify-between">
                                                    <span className="text-neutral-600 line-clamp-1 flex-1 mr-2">{item.productName} x{item.quantity}</span>
                                                    <span className="text-neutral-900 font-medium whitespace-nowrap">{formatPrice(item.price)}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="text-xs border-t border-neutral-100 pt-3 space-y-1">
                                            <div className="flex justify-between text-neutral-500">
                                                <span>Phí ship</span>
                                                <span>{formatPrice(orderDetail.shippingFee)}</span>
                                            </div>
                                            <div className="flex justify-between font-semibold text-neutral-900">
                                                <span>Tổng</span>
                                                <span>{formatPrice(orderDetail.totalAmount)}</span>
                                            </div>
                                        </div>
                                        {orderDetail.trackingCode && (
                                            <div className="text-xs bg-neutral-50 rounded-lg p-2">
                                                <p className="text-neutral-500">Mã tracking</p>
                                                <p className="font-mono font-medium text-neutral-900">{orderDetail.trackingCode}</p>
                                            </div>
                                        )}
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-neutral-700">Cập nhật trạng thái</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {["CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED"].map((s) => (
                                                    <button
                                                        key={s}
                                                        disabled={updatingStatus || orderDetail.orderStatus === s}
                                                        onClick={() => updateStatus(orderDetail.orderId, s)}
                                                        className={`px-2 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-40 ${orderDetail.orderStatus === s ? "bg-neutral-900 text-white" : "border border-neutral-200 text-neutral-600 hover:bg-neutral-50"}`}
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
                    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                        {tickets.length === 0 ? (
                            <p className="text-center text-neutral-400 py-12 text-sm">Không có yêu cầu hỗ trợ nào</p>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {tickets.map((t) => (
                                    <div key={t.ticketId} className="p-4 hover:bg-neutral-50">
                                        <div className="flex gap-3 items-start">
                                            <div className="flex-1 min-w-0">
                                                {/* Phần trạng thái và thông tin */}
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === "OPEN" ? "bg-red-100 text-red-600" :
                                                            t.status === "IN_PROGRESS" ? "bg-yellow-100 text-yellow-600" :
                                                                "bg-green-100 text-green-600"
                                                        }`}>{t.status}</span>
                                                    {t.orderCode && <span className="text-xs text-neutral-400">#{t.orderCode}</span>}
                                                </div>
                                                <p className="text-sm font-medium text-neutral-900">{t.title}</p>
                                                <p className="text-xs text-neutral-500 mt-0.5">{t.content}</p>
                                                {t.imageUrl && (
                                                    <a href={t.imageUrl} target="_blank" rel="noreferrer"
                                                        className="text-xs text-amber-500 hover:underline mt-1 block">
                                                        Xem ảnh đính kèm
                                                    </a>
                                                )}
                                                <p className="text-xs text-neutral-400 mt-1">
                                                    {t.customerName} · {t.customerEmail} · {formatDate(t.createdAt)}
                                                </p>

                                                {/* Hiển thị phản hồi cũ nếu có */}
                                                {t.staffReply && (
                                                    <div className="mt-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                                                        <p className="text-xs font-medium text-green-700 mb-0.5">Đã phản hồi:</p>
                                                        <p className="text-xs text-green-800">{t.staffReply}</p>
                                                        <p className="text-xs text-green-600 mt-0.5">{formatDate(t.repliedAt)}</p>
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
                                                        className={`px-2 py-1 rounded text-xs font-medium transition disabled:opacity-40 ${t.status === s ? "bg-neutral-900 text-white" : "border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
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