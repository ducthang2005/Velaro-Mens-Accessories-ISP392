// File: src/pages/account/MySupportTickets.jsx
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/common/ConfirmModal";
import supportService from "../../services/supportService";
import useChatWindow from "../../hooks/useChatWindow";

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
    const location = useLocation();
    const navigate = useNavigate();

    const [tickets, setTickets] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [detail, setDetail] = useState(null);
    const [loadingList, setLoadingList] = useState(true);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [sending, setSending] = useState(false);
    const [closing, setClosing] = useState(false);
    const [replyImage, setReplyImage] = useState(null);
    const [replyImagePreview, setReplyImagePreview] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const {
        containerRef: chatContainerRef,
        visibleMessages,
        hasMore: hasMoreMessages,
        loadMore: loadMoreMessages,
        handleScroll: handleChatScroll,
    } = useChatWindow(detail?.messages, selectedId, 30);
    const replyFileInputRef = useRef(null);

    // Create ticket modal state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({ title: "", content: "", orderId: "", imageUrl: "" });
    const [creatingImage, setCreatingImage] = useState(false);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState("");
    const createFileInputRef = useRef(null);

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

    // Mở sẵn modal tạo ticket nếu điều hướng tới từ AI chatbox
    useEffect(() => {
        if (location.state?.openCreate) {
            setShowCreateModal(true);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state]);

    // Tự động mở thẳng đoạn chat ticket khi điều hướng từ thông báo (?ticketId=... hoặc ?ticketTitle=...)
    useEffect(() => {
        if (loadingList || tickets.length === 0 || !location.search) return;
        const params = new URLSearchParams(location.search);
        const targetId = params.get("ticketId");
        const targetTitle = params.get("ticketTitle");
        if (!targetId && !targetTitle) return;

        const matched = tickets.find((t) => {
            if (targetId && String(t.ticketId) === String(targetId)) return true;
            if (targetTitle && t.title && t.title.trim().toLowerCase() === targetTitle.trim().toLowerCase()) return true;
            return false;
        });

        if (matched) {
            openDetail(matched.ticketId);
            navigate(location.pathname, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadingList, tickets, location.search]);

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

    const refreshDetailSilently = async (id) => {
        try {
            const r = await fetch(`/api/support/tickets/${id}/detail`, { headers });
            if (r.ok) {
                const data = await r.json();
                setDetail(data);
            }
        } catch (e) {
            console.error("Lỗi khi refresh ngầm:", e);
        }
    };



    // Tự động load lại tin nhắn của ticket đang mở (polling mỗi 5s)
    useEffect(() => {
        if (!selectedId) return;
        const interval = setInterval(() => {
            fetch(`/api/support/tickets/${selectedId}/detail`, { headers })
                .then((r) => (r.ok ? r.json() : null))
                .then((data) => {
                    if (!data) return;
                    setDetail((prev) =>
                        JSON.stringify(prev) === JSON.stringify(data) ? prev : data
                    );
                })
                .catch(() => {});
        }, 5000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedId]);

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
        if ((!replyText.trim() && !replyImage) || !detail) return;
        setSending(true);
        try {
            let imageUrl = null;
            if (replyImage) {
                setUploadingImage(true);
                const uploadData = await supportService.uploadImage(replyImage);
                imageUrl = uploadData.imageUrl;
                setUploadingImage(false);
            }

            const r = await fetch(`/api/support/tickets/${detail.ticketId}/customer-reply`, {
                method: "POST",
                headers,
                body: JSON.stringify({ content: replyText, imageUrl }),
            });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                throw new Error(err.message || "Gửi tin nhắn thất bại");
            }
            setReplyText("");
            removeReplyImage();
            refreshDetailSilently(detail.ticketId);
            await loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setSending(false);
            setUploadingImage(false);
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
            refreshDetailSilently(detail.ticketId);
            await loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setClosing(false);
        }
    };

    const closedTicketsCount = tickets.filter((t) => t.status === "CLOSED").length;

    const handleConfirmDelete = async () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        try {
            if (deleteTarget.type === "closed") {
                const res = await supportService.deleteClosedTickets();
                const count = res?.deletedCount ?? 0;
                const closedIds = new Set(tickets.filter((t) => t.status === "CLOSED").map((t) => t.ticketId));
                setTickets((prev) => prev.filter((t) => t.status !== "CLOSED"));
                if (selectedId && closedIds.has(selectedId)) {
                    setSelectedId(null);
                    setDetail(null);
                }
                toast.success(`Đã xóa ${count} đoạn chat đã đóng.`);
            } else if (deleteTarget.ticket) {
                const targetId = deleteTarget.ticket.ticketId;
                await supportService.deleteMyTicket(targetId);
                setTickets((prev) => prev.filter((t) => t.ticketId !== targetId));
                if (selectedId === targetId) {
                    setSelectedId(null);
                    setDetail(null);
                }
                toast.success("Đã xóa đoạn chat hỗ trợ.");
            }
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err?.response?.data?.message || err?.response?.data?.error || "Không thể xóa đoạn chat.");
        } finally {
            setDeleting(false);
        }
    };

    // ── Create ticket modal ──
    const resetCreateForm = () => {
        setCreateForm({ title: "", content: "", orderId: "", imageUrl: "" });
        setCreateError("");
        if (createFileInputRef.current) createFileInputRef.current.value = "";
    };

    const closeCreateModal = () => {
        setShowCreateModal(false);
        resetCreateForm();
    };

    const handleCreateImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setCreatingImage(true);
        setCreateError("");
        try {
            const data = await supportService.uploadImage(file);
            setCreateForm((p) => ({ ...p, imageUrl: data.imageUrl }));
        } catch (err) {
            setCreateError(err.message);
        } finally {
            setCreatingImage(false);
        }
    };

    const removeCreateImage = () => {
        setCreateForm((p) => ({ ...p, imageUrl: "" }));
        if (createFileInputRef.current) createFileInputRef.current.value = "";
    };

    const createTicket = async () => {
        if (!createForm.title.trim() || !createForm.content.trim()) return;
        setCreating(true);
        setCreateError("");
        try {
            const r = await fetch("/api/support/tickets", {
                method: "POST",
                headers,
                body: JSON.stringify({
                    title: createForm.title,
                    content: createForm.content,
                    imageUrl: createForm.imageUrl || null,
                    orderId: createForm.orderId ? parseInt(createForm.orderId) : null,
                }),
            });

            if (!r.ok) {
                const errData = await r.json().catch(() => ({}));

                // Kiểm tra xem errData có chứa thuộc tính error hay không
                if (errData && errData.error) {
                    // Lấy toàn bộ chuỗi error đó
                    let fullError = errData.error;

                    // Cắt bỏ phần mã lỗi "429 TOO_MANY_REQUESTS " (nếu có)
                    const cleanMessage = fullError.replace(/^[0-9]+ [A-Z_]+ /, '').replace(/"/g, '');

                    setCreateError(cleanMessage);
                } else {
                    setCreateError("Gửi yêu cầu thất bại");
                }

                setCreating(false); // Tắt loading
                return; // Dừng hàm tại đây, không ném throw nữa
            }

            const created = await r.json();
            closeCreateModal();
            await loadTickets();
            openDetail(created.ticketId);
        } catch (err) {
            setCreateError(err.message);
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="min-h-screen bg-primary p-6 text-textPrimary">
            <div className="max-w-5xl mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-textPrimary via-textSecondary to-textSecondary">
                            Yêu cầu hỗ trợ của tôi
                        </h1>
                        <p className="text-sm text-textSecondary mt-1">Theo dõi và trả lời các yêu cầu hỗ trợ bạn đã gửi</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-4 py-2 bg-accentGold text-white rounded-lg text-sm font-medium hover:bg-accentHover transition"
                    >
                        + Yêu cầu mới
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                    {/* Danh sách ticket */}
                    <div className="w-full md:w-72 flex-shrink-0 bg-secondary rounded-xl border border-borderColor overflow-hidden self-start">
                        {!loadingList && closedTicketsCount > 0 && (
                            <div className="px-3 py-2 border-b border-borderColor bg-tertiary/60 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-medium text-textSecondary">
                                    {tickets.length} cuộc trò chuyện
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget({ type: "closed" })}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:text-red-400 transition cursor-pointer"
                                >
                                    <Trash2 size={12} />
                                    <span>Xóa đã đóng ({closedTicketsCount})</span>
                                </button>
                            </div>
                        )}
                        {loadingList ? (
                            <p className="text-center text-textSecondary py-8 text-sm">Đang tải...</p>
                        ) : tickets.length === 0 ? (
                            <p className="text-center text-textSecondary py-8 text-sm px-4">Bạn chưa gửi yêu cầu hỗ trợ nào</p>
                        ) : (
                            <div className="divide-y divide-borderColor max-h-[70vh] overflow-y-auto">
                                {tickets.map((t) => (
                                    <div
                                        key={t.ticketId}
                                        className={`relative group hover:bg-tertiary transition ${selectedId === t.ticketId ? "bg-tertiary" : ""}`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => openDetail(t.ticketId)}
                                            className="w-full text-left p-3 pr-9 cursor-pointer"
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusInfo(t.status).color}`}>
                                                        {statusInfo(t.status).label}
                                                    </span>
                                                    {t.source === "CONTACT_FORM" && (
                                                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-accentGold/15 text-accentGold border border-accentGold/25">
                                                            Liên hệ
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[10px] text-textSecondary shrink-0">{formatDate(t.lastMessageAt || t.createdAt)}</span>
                                            </div>
                                            <p className="text-sm font-medium text-textPrimary line-clamp-1">{t.title}</p>
                                            {t.lastMessagePreview && (
                                                <p className="text-[11px] text-textSecondary line-clamp-1 mt-0.5 italic">{t.lastMessagePreview}</p>
                                            )}
                                            {t.orderCode && <p className="text-[10px] text-textSecondary mt-0.5">#{t.orderCode}</p>}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setDeleteTarget({ type: "single", ticket: t });
                                            }}
                                            title="Xóa đoạn chat này"
                                            aria-label="Xóa đoạn chat này"
                                            className="absolute right-2 bottom-2.5 p-1.5 rounded-lg text-textSecondary hover:text-red-500 hover:bg-red-500/10 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition cursor-pointer"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Chi tiết + thread */}
                    <div className="flex-1 bg-secondary rounded-xl border border-borderColor flex flex-col h-[75vh]">
                        {!selectedId ? (
                            <div className="flex-1 flex items-center justify-center text-sm text-textSecondary">
                                Chọn một yêu cầu để xem chi tiết, hoặc tạo yêu cầu mới
                            </div>
                        ) : loadingDetail ? (
                            <div className="flex-1 flex items-center justify-center text-sm text-textSecondary">
                                Đang tải...
                            </div>
                        ) : detail ? (
                            <>
                                <div className="p-4 border-b border-borderColor flex items-center justify-between gap-3 shrink-0">
                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-textPrimary truncate">{detail.title}</h3>
                                        {detail.orderCode && <p className="text-xs text-textSecondary mt-0.5">Đơn hàng #{detail.orderCode}</p>}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${statusInfo(detail.status).color}`}>
                                            {statusInfo(detail.status).label}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget({ type: "single", ticket: detail })}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-red-500/25 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition cursor-pointer"
                                            title="Xóa đoạn chat này"
                                        >
                                            <Trash2 size={13} />
                                            <span>Xóa đoạn chat</span>
                                        </button>
                                    </div>
                                </div>

                                {detail.content && (
                                    <div className="px-4 py-3 border-b border-borderColor bg-tertiary shrink-0 max-h-36 overflow-y-auto">
                                        <p className="text-xs font-medium text-textSecondary mb-1">Mô tả chi tiết</p>
                                        <p className="text-sm text-textPrimary whitespace-pre-wrap">{detail.content}</p>
                                        {detail.imageUrl && (
                                            <a href={detail.imageUrl} target="_blank" rel="noreferrer" className="text-xs text-accentGold hover:underline mt-2 block">
                                                Xem ảnh đính kèm
                                            </a>
                                        )}
                                    </div>
                                )}

                                {/* Thread */}
                                <div
                                    ref={chatContainerRef}
                                    onScroll={handleChatScroll}
                                    className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
                                >
                                    {hasMoreMessages && (
                                        <div className="flex justify-center pb-1">
                                            <button
                                                type="button"
                                                onClick={loadMoreMessages}
                                                className="px-3 py-1 rounded-full text-xs font-medium bg-tertiary border border-borderColor text-textSecondary hover:text-textPrimary hover:bg-primary/40 transition"
                                            >
                                                Xem tin nhắn cũ hơn
                                            </button>
                                        </div>
                                    )}
                                    {visibleMessages.map((m) => (
                                        <div key={m.messageId} className={`flex ${m.senderType === "STAFF" ? "justify-start" : "justify-end"}`}>
                                            <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${m.senderType === "STAFF"
                                                ? "bg-tertiary border border-borderColor text-textPrimary"
                                                : "bg-accentGold text-white"
                                                }`}>
                                                <p className={`text-[10px] font-medium mb-1 ${m.senderType === "STAFF" ? "text-accentGold" : "text-white/80"}`}>
                                                    {m.senderType === "STAFF" ? `${m.senderName} · Velaro Support` : "Bạn"}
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
                                                <p className={`text-[10px] mt-1 ${m.senderType === "STAFF" ? "text-textSecondary" : "text-white/70"}`}>
                                                    {formatDate(m.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Ô nhập / đóng ticket */}
                                <div className="p-4 border-t border-borderColor shrink-0">
                                    {detail.status === "CLOSED" ? (
                                        <p className="text-xs text-textSecondary text-center">Yêu cầu này đã được đóng.</p>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {replyImagePreview && (
                                                <div className="relative inline-block">
                                                    <img src={replyImagePreview} alt="preview" className="h-16 w-16 rounded-lg object-cover border border-borderColor" />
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
                                                    className="flex items-center justify-center px-3 border border-borderColor rounded-lg text-textSecondary hover:bg-tertiary hover:text-accentGold hover:border-textSecondary transition self-stretch"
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
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                                            e.preventDefault();
                                                            if (!sending && (replyText.trim() || replyImage)) {
                                                                sendReply();
                                                            }
                                                        }
                                                    }}
                                                    placeholder="Nhập tin nhắn của bạn..."
                                                    className="flex-1 bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-accentGold text-textPrimary placeholder:text-textSecondary"
                                                />
                                                <button
                                                    onClick={sendReply}
                                                    disabled={sending || (!replyText.trim() && !replyImage)}
                                                    className="px-4 py-2 bg-accentGold text-white rounded-lg text-xs font-medium disabled:opacity-40 self-end"
                                                >
                                                    {uploadingImage ? "Đang tải ảnh..." : sending ? "Đang gửi..." : "Gửi"}
                                                </button>
                                            </div>
                                            <button
                                                onClick={closeTicket}
                                                disabled={closing}
                                                className="self-end text-xs text-textSecondary hover:text-red-500 transition disabled:opacity-40"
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

            {/* Modal tạo ticket mới */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
                    onClick={(e) => { if (e.target === e.currentTarget) closeCreateModal(); }}
                >
                    <div className="w-full max-w-lg bg-secondary rounded-2xl border border-borderColor p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-textPrimary">Gửi yêu cầu hỗ trợ mới</h2>
                            <button onClick={closeCreateModal} className="text-textSecondary hover:text-textPrimary text-sm">
                                ✕ Đóng
                            </button>
                        </div>

                        {createError && (
                            <div className="mb-3 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                                {createError}
                            </div>
                        )}

                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs text-textSecondary mb-1">Tiêu đề vấn đề *</label>
                                <input
                                    type="text"
                                    value={createForm.title}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
                                    placeholder="VD: Đơn hàng bị giao sai sản phẩm"
                                    className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:border-accentGold"
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-textSecondary mb-1">Mô tả chi tiết *</label>
                                <textarea
                                    rows={4}
                                    value={createForm.content}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, content: e.target.value }))}
                                    placeholder="Mô tả cụ thể vấn đề bạn gặp phải..."
                                    className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary resize-none focus:outline-none focus:border-accentGold"
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-textSecondary mb-1">Mã đơn hàng liên quan (nếu có)</label>
                                <input
                                    type="text"
                                    value={createForm.orderId}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, orderId: e.target.value }))}
                                    placeholder="VD: 1024"
                                    className="w-full bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary focus:outline-none focus:border-accentGold"
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-textSecondary mb-1">Ảnh đính kèm (nếu có)</label>
                                {createForm.imageUrl ? (
                                    <div className="relative inline-block">
                                        <img src={createForm.imageUrl} alt="preview" className="h-20 w-20 rounded-lg object-cover border border-borderColor" />
                                        <button
                                            onClick={removeCreateImage}
                                            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <input
                                        type="file"
                                        accept="image/*"
                                        ref={createFileInputRef}
                                        onChange={handleCreateImageUpload}
                                        className="w-full text-sm text-textSecondary file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-accentGold/10 file:text-accentGold file:cursor-pointer"
                                    />
                                )}
                                {creatingImage && <p className="text-xs text-textSecondary mt-1">Đang tải ảnh...</p>}
                            </div>
                        </div>

                        <div className="flex gap-2 mt-5">
                            <button
                                onClick={closeCreateModal}
                                className="flex-1 border border-borderColor text-textSecondary rounded-lg py-2 text-sm font-medium hover:bg-tertiary transition"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={createTicket}
                                disabled={creating || creatingImage || !createForm.title.trim() || !createForm.content.trim()}
                                className="flex-1 bg-accentGold text-white rounded-lg py-2 text-sm font-medium disabled:opacity-40"
                            >
                                {creating ? "Đang gửi..." : "Create ticket"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modal xác nhận xóa đoạn chat */}
            <ConfirmModal
                isOpen={Boolean(deleteTarget)}
                title={
                    deleteTarget?.type === "closed"
                        ? `Xóa ${closedTicketsCount} đoạn chat đã đóng?`
                        : "Xóa đoạn chat hỗ trợ?"
                }
                message={
                    deleteTarget?.type === "closed"
                        ? "Toàn bộ các cuộc trò chuyện đã đóng sẽ bị ẩn khỏi danh sách của bạn."
                        : deleteTarget?.ticket?.status !== "CLOSED"
                            ? `Đoạn chat "${deleteTarget?.ticket?.title || ""}" sẽ được tự động đóng và xóa khỏi danh sách của bạn.`
                            : `Đoạn chat "${deleteTarget?.ticket?.title || ""}" sẽ bị xóa khỏi danh sách của bạn.`
                }
                confirmText={deleting ? "Đang xóa..." : "Xóa đoạn chat"}
                cancelText="Hủy"
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    if (!deleting) setDeleteTarget(null);
                }}
            />
        </div>
    );
}