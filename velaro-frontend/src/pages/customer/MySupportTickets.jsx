// File: src/pages/account/MySupportTickets.jsx
import { useState, useEffect, useRef } from "react";

const statusInfo = (status) => {
    switch (status) {
        case "OPEN": return { label: "Đang mở", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        case "IN_PROGRESS": return { label: "Đang xử lý", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "CLOSED": return { label: "Đã đóng", color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
        default: return { label: status || "—", color: "bg-gray-500/10 text-gray-400 border-gray-500/20" };
    }
};

const formatDate = (dt) =>
    dt ? new Date(dt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export default function MySupportTickets() {
    const [tickets, setTickets] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [detail, setDetail] = useState(null);
    const [loadingList, setLoadingList] = useState(true);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [sending, setSending] = useState(false);
    const [closing, setClosing] = useState(false);
    const threadEndRef = useRef(null);

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    const loadTickets = async () => {
        setLoadingList(true);
        try {
            const r = await fetch("/api/support/tickets/my", { headers });
            if (!r.ok) throw new Error("Không tải được danh sách yêu cầu hỗ trợ");
            setTickets(await r.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingList(false);
        }
    };

    useEffect(() => { loadTickets(); }, []);

    const openDetail = async (id) => {
        setSelectedId(id);
        setLoadingDetail(true);
        setDetail(null);
        try {
            const r = await fetch(`/api/support/tickets/${id}/detail`, { headers });
            if (!r.ok) throw new Error("Không tải được chi tiết yêu cầu");
            setDetail(await r.json());
        } catch (e) {
            console.error(e);
            alert(e.message);
        } finally {
            setLoadingDetail(false);
        }
    };

    useEffect(() => {
        threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [detail?.messages]);

    const sendReply = async () => {
        if (!replyText.trim() || !detail) return;
        setSending(true);
        try {
            const r = await fetch(`/api/support/tickets/${detail.ticketId}/customer-reply`, {
                method: "POST",
                headers,
                body: JSON.stringify({ content: replyText }),
            });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                throw new Error(err.message || "Gửi tin nhắn thất bại");
            }
            setReplyText("");
            await openDetail(detail.ticketId);
            await loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setSending(false);
        }
    };

    const closeTicket = async () => {
        if (!detail) return;
        if (!confirm("Đóng yêu cầu hỗ trợ này? Bạn sẽ không thể gửi thêm tin nhắn sau khi đóng.")) return;
        setClosing(true);
        try {
            const r = await fetch(`/api/support/tickets/${detail.ticketId}/close`, {
                method: "PUT",
                headers,
            });
            if (!r.ok) throw new Error("Đóng yêu cầu thất bại");
            await openDetail(detail.ticketId);
            await loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setClosing(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] p-6 text-gray-200">
            <div className="max-w-5xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500">
                        Yêu cầu hỗ trợ của tôi
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">Theo dõi và trả lời các yêu cầu hỗ trợ bạn đã gửi</p>
                </div>

                <div className="flex gap-4">
                    {/* Danh sách ticket */}
                    <div className="w-72 flex-shrink-0 bg-[#111] rounded-xl border border-gray-800 overflow-hidden self-start">
                        {loadingList ? (
                            <p className="text-center text-gray-500 py-8 text-sm">Đang tải...</p>
                        ) : tickets.length === 0 ? (
                            <p className="text-center text-gray-500 py-8 text-sm px-4">Bạn chưa gửi yêu cầu hỗ trợ nào</p>
                        ) : (
                            <div className="divide-y divide-gray-800 max-h-[70vh] overflow-y-auto">
                                {tickets.map((t) => (
                                    <button
                                        key={t.ticketId}
                                        onClick={() => openDetail(t.ticketId)}
                                        className={`w-full text-left p-3 hover:bg-[#1a1a1a] transition ${selectedId === t.ticketId ? "bg-[#1a1a1a]" : ""}`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusInfo(t.status).color}`}>
                                                {statusInfo(t.status).label}
                                            </span>
                                            <span className="text-[10px] text-gray-500">{formatDate(t.createdAt)}</span>
                                        </div>
                                        <p className="text-sm font-medium text-gray-200 line-clamp-1">{t.title}</p>
                                        {t.orderCode && <p className="text-[10px] text-gray-500 mt-0.5">#{t.orderCode}</p>}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Chi tiết + thread */}
                    <div className="flex-1 bg-[#111] rounded-xl border border-gray-800 flex flex-col min-h-[70vh]">
                        {!selectedId ? (
                            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                                Chọn một yêu cầu để xem chi tiết
                            </div>
                        ) : loadingDetail ? (
                            <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                                Đang tải...
                            </div>
                        ) : detail ? (
                            <>
                                <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold text-gray-200">{detail.title}</h3>
                                        {detail.orderCode && <p className="text-xs text-gray-500 mt-0.5">Đơn hàng #{detail.orderCode}</p>}
                                    </div>
                                    <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${statusInfo(detail.status).color}`}>
                                        {statusInfo(detail.status).label}
                                    </span>
                                </div>

                                {detail.content && (
                                    <div className="px-4 py-3 border-b border-gray-800 bg-[#0d0d0d]">
                                        <p className="text-xs font-medium text-gray-400 mb-1">Mô tả chi tiết</p>
                                        <p className="text-sm text-gray-200 whitespace-pre-wrap">{detail.content}</p>
                                        {detail.imageUrl && (
                                            <a href={detail.imageUrl} target="_blank" rel="noreferrer" className="text-xs text-amber-500 hover:underline mt-2 block">
                                                Xem ảnh đính kèm
                                            </a>
                                        )}
                                    </div>
                                )}

                                {/* Thread */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {detail.messages?.map((m) => (
                                        <div key={m.messageId} className={`flex ${m.senderType === "STAFF" ? "justify-start" : "justify-end"}`}>
                                            <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                                                m.senderType === "STAFF"
                                                    ? "bg-[#1a1a1a] border border-gray-800 text-gray-200"
                                                    : "bg-amber-500 text-neutral-900"
                                            }`}>
                                                <p className={`text-[10px] font-medium mb-1 ${m.senderType === "STAFF" ? "text-amber-400" : "text-neutral-800"}`}>
                                                    {m.senderType === "STAFF" ? `${m.senderName} · Velaro Support` : "Bạn"}
                                                </p>
                                                <p className="whitespace-pre-wrap">{m.content}</p>
                                                {m.imageUrl && (
                                                    <a href={m.imageUrl} target="_blank" rel="noreferrer" className="text-xs underline block mt-1">
                                                        Xem ảnh đính kèm
                                                    </a>
                                                )}
                                                <p className={`text-[10px] mt-1 ${m.senderType === "STAFF" ? "text-gray-500" : "text-neutral-700"}`}>
                                                    {formatDate(m.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={threadEndRef} />
                                </div>

                                {/* Ô nhập / đóng ticket */}
                                <div className="p-4 border-t border-gray-800">
                                    {detail.status === "CLOSED" ? (
                                        <p className="text-xs text-gray-500 text-center">Yêu cầu này đã được đóng.</p>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <textarea
                                                    rows={2}
                                                    value={replyText}
                                                    onChange={(e) => setReplyText(e.target.value)}
                                                    placeholder="Nhập tin nhắn của bạn..."
                                                    className="flex-1 bg-[#1a1a1a] border border-gray-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-gray-500 text-gray-200 placeholder:text-gray-500"
                                                />
                                                <button
                                                    onClick={sendReply}
                                                    disabled={sending || !replyText.trim()}
                                                    className="px-4 py-2 bg-amber-500 text-neutral-900 rounded-lg text-xs font-medium disabled:opacity-40 self-end"
                                                >
                                                    {sending ? "Đang gửi..." : "Gửi"}
                                                </button>
                                            </div>
                                            <button
                                                onClick={closeTicket}
                                                disabled={closing}
                                                className="self-end text-xs text-gray-400 hover:text-red-400 transition disabled:opacity-40"
                                            >
                                                {closing ? "Đang đóng..." : "Kết thúc và đóng yêu cầu này"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}