import { useMemo, useRef, useState } from "react";
import {
    ArrowLeft,
    ImagePlus,
    Loader2,
    MessageSquare,
    RefreshCw,
    Search,
    Send,
    X,
} from "lucide-react";
import useChatWindow from "../../hooks/useChatWindow";
import {
    STAFF_TICKET_FILTERS,
    filterStaffTickets,
    formatDateTime,
    getTicketStatusMeta,
} from "../../utils/staffDashboardHelpers";

function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "KH";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StaffSupportView({
    tickets = [],
    loadingTickets = false,
    isRefreshing = false,
    onRefresh,
    selectedTicketId,
    ticketDetail,
    loadingTicketDetail = false,
    onSelectTicket,
    onClearSelectedTicket,
    onUpdateTicketStatus,
    onSendReply,
    sendingReply = false,
    uploadingImage = false,
}) {
    const [filter, setFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [replyText, setReplyText] = useState("");
    const [replyImage, setReplyImage] = useState(null);
    const [replyImagePreview, setReplyImagePreview] = useState(null);
    const replyFileInputRef = useRef(null);

    const {
        containerRef: threadContainerRef,
        visibleMessages,
        hasMore: hasMoreMessages,
        loadMore: loadMoreMessages,
        handleScroll: handleThreadScroll,
    } = useChatWindow(ticketDetail?.messages, selectedTicketId, 30);

    const filteredTickets = useMemo(
        () => filterStaffTickets(tickets, { filter, searchQuery }),
        [tickets, filter, searchQuery]
    );

    const filterCounts = useMemo(() => {
        const list = Array.isArray(tickets) ? tickets : [];
        return {
            all: list.length,
            OPEN: list.filter((t) => t?.status === "OPEN").length,
            IN_PROGRESS: list.filter((t) => t?.status === "IN_PROGRESS").length,
            guest: list.filter((t) => !!t?.guestTicket).length,
            CLOSED: list.filter((t) => t?.status === "CLOSED").length,
        };
    }, [tickets]);

    const handleReplyImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setReplyImage(file);
        setReplyImagePreview(URL.createObjectURL(file));
    };

    const removeReplyImage = () => {
        if (replyImagePreview) {
            URL.revokeObjectURL(replyImagePreview);
        }
        setReplyImage(null);
        setReplyImagePreview(null);
        if (replyFileInputRef.current) replyFileInputRef.current.value = "";
    };

    const handleSubmitReply = async () => {
        if ((!replyText.trim() && !replyImage) || !ticketDetail || sendingReply) return;
        const ok = await onSendReply({
            ticketId: ticketDetail.ticketId,
            replyText,
            replyImage,
        });
        if (ok) {
            setReplyText("");
            removeReplyImage();
        }
    };

    return (
        <div className="space-y-4">
            {/* Header (hidden on mobile when thread is open to maximize chat height) */}
            <div
                className={`flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
                    selectedTicketId ? "hidden lg:flex" : "flex"
                }`}
            >
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-textPrimary sm:text-2xl">
                        Hỗ trợ Khách hàng
                    </h1>
                    <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
                        Tiếp nhận và phản hồi yêu cầu từ khách hàng theo thời gian thực
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={loadingTickets || isRefreshing}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-borderColor bg-white px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-xs transition-colors hover:border-accentGold hover:text-accentGold disabled:opacity-60 cursor-pointer dark:bg-[#1a1a1a]"
                >
                    <RefreshCw
                        size={14}
                        className={loadingTickets || isRefreshing ? "animate-spin text-accentGold" : ""}
                    />
                    <span>Làm mới</span>
                </button>
            </div>

            {/* Responsive Master-Detail Inbox */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left Column / Mobile Master List */}
                <div
                    className={`lg:col-span-4 rounded-2xl border border-borderColor bg-white shadow-xs overflow-hidden flex-col dark:bg-[#1a1a1a] ${
                        selectedTicketId ? "hidden lg:flex" : "flex"
                    }`}
                >
                    {/* Search + Quick Filters */}
                    <div className="border-b border-borderColor p-3 space-y-2.5">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Tìm tiêu đề, tên khách, mã đơn..."
                                className="w-full rounded-xl border border-borderColor bg-primary pl-9 pr-8 py-2 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-accentGold dark:bg-[#141414]"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                                    aria-label="Xóa tìm kiếm"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                            {STAFF_TICKET_FILTERS.map((f) => {
                                const active = filter === f.key;
                                const count = filterCounts[f.key] ?? 0;
                                return (
                                    <button
                                        key={f.key}
                                        type="button"
                                        onClick={() => setFilter(f.key)}
                                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                            active
                                                ? "bg-textPrimary text-primary font-semibold"
                                                : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                        }`}
                                    >
                                        <span>{f.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                                                active ? "bg-white/20 text-primary" : "bg-secondary text-textMuted"
                                            }`}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Ticket List */}
                    <div className="divide-y divide-borderColor max-h-[68dvh] lg:max-h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar">
                        {loadingTickets && tickets.length === 0 ? (
                            <div className="p-3.5 space-y-3">
                                <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-accentGold">
                                    <Loader2 size={14} className="animate-spin" />
                                    <span>Đang tải yêu cầu hỗ trợ...</span>
                                </div>
                                {[...Array(4)].map((_, idx) => (
                                    <div
                                        key={`ticket-skel-${idx}`}
                                        className="h-20 rounded-xl bg-tertiary/60 animate-pulse"
                                    />
                                ))}
                            </div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="px-4 py-12 text-center text-textMuted">
                                <MessageSquare size={24} className="mx-auto mb-2 opacity-50" />
                                <p className="text-xs font-semibold text-textSecondary">
                                    Không có yêu cầu hỗ trợ phù hợp
                                </p>
                            </div>
                        ) : (
                            filteredTickets.map((t) => {
                                const meta = getTicketStatusMeta(t.status);
                                const isActive = selectedTicketId === t.ticketId;

                                return (
                                    <button
                                        key={t.ticketId}
                                        type="button"
                                        onClick={() => onSelectTicket(t.ticketId)}
                                        className={`w-full text-left p-3.5 transition-colors cursor-pointer hover:bg-primary/70 dark:hover:bg-[#222222] ${
                                            isActive
                                                ? "bg-[#f4efe7]/80 border-l-[3px] border-l-accentGold dark:bg-[#22201d]"
                                                : ""
                                        }`}
                                    >
                                        <div className="flex items-start gap-2.5">
                                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accentGold/12 text-[11px] font-bold text-accentGold">
                                                {getInitials(t.customerName)}
                                            </span>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.color}`}
                                                        >
                                                            <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                                                            {meta.label}
                                                        </span>
                                                        {t.source === "CONTACT_FORM" && (
                                                            <span className="rounded-full border border-amber-500/25 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-amber-600 dark:text-amber-400">
                                                                Liên hệ
                                                            </span>
                                                        )}
                                                        {t.guestTicket && (
                                                            <span className="rounded-full border border-blue-500/25 bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-blue-600 dark:text-blue-400">
                                                                Vãng lai
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-[10px] text-textMuted shrink-0">
                                                        {formatDateTime(t.lastMessageAt || t.createdAt)}
                                                    </span>
                                                </div>

                                                <p className="text-xs sm:text-sm font-semibold text-textPrimary line-clamp-1">
                                                    {t.title}
                                                </p>
                                                <p className="text-[11px] text-textMuted mt-0.5 truncate">
                                                    {t.customerName}
                                                    {t.orderCode ? ` · #${t.orderCode}` : ""}
                                                </p>
                                                {t.lastMessagePreview && (
                                                    <p className="text-[11px] text-textSecondary line-clamp-1 mt-0.5 italic">
                                                        {t.lastMessagePreview}
                                                    </p>
                                                )}
                                                <p className="text-[11px] mt-1">
                                                    {t.lastStaffName ? (
                                                        <span className="font-medium text-accentGold">
                                                            Đang hỗ trợ: {t.lastStaffName}
                                                        </span>
                                                    ) : (
                                                        <span className="text-textMuted">
                                                            Chưa có nhân viên phụ trách
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Column / Mobile Detail Screen */}
                <div
                    className={`lg:col-span-8 rounded-2xl border border-borderColor bg-white shadow-xs flex-col overflow-hidden dark:bg-[#1a1a1a] h-[calc(100dvh-165px)] min-h-[440px] lg:h-[calc(100vh-200px)] ${
                        selectedTicketId ? "flex" : "hidden lg:flex"
                    }`}
                >
                    {!selectedTicketId ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-textMuted">
                            <MessageSquare size={32} className="mb-2 opacity-40 text-accentGold" />
                            <p className="text-sm font-semibold text-textSecondary">
                                Chọn một hội thoại bên trái để bắt đầu hỗ trợ
                            </p>
                            <p className="mt-1 text-xs">
                                Tin nhắn mới sẽ được tự động cập nhật mỗi 5 giây
                            </p>
                        </div>
                    ) : loadingTicketDetail ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-xs text-textMuted">
                            <Loader2 size={22} className="animate-spin text-accentGold" />
                            <span>Đang tải nội dung hội thoại...</span>
                        </div>
                    ) : ticketDetail ? (
                        <>
                            {/* Thread Header */}
                            <div className="border-b border-borderColor px-4 py-3 shrink-0 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-2.5 min-w-0">
                                        <button
                                            type="button"
                                            onClick={onClearSelectedTicket}
                                            className="lg:hidden inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-borderColor bg-primary px-2.5 text-xs font-semibold text-textPrimary dark:bg-[#141414]"
                                        >
                                            <ArrowLeft size={14} />
                                            <span>Danh sách</span>
                                        </button>

                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className="text-sm sm:text-base font-bold text-textPrimary truncate">
                                                    {ticketDetail.title}
                                                </h2>
                                                {ticketDetail.source === "CONTACT_FORM" && (
                                                    <span className="rounded-full border border-amber-500/25 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                                        Từ form Liên hệ
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-textMuted truncate mt-0.5">
                                                {ticketDetail.customerName}
                                                {ticketDetail.customerEmail ? ` · ${ticketDetail.customerEmail}` : ""}
                                                {ticketDetail.orderCode ? ` · #${ticketDetail.orderCode}` : ""}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                                            getTicketStatusMeta(ticketDetail.status).color
                                        }`}
                                    >
                                        {getTicketStatusMeta(ticketDetail.status).label}
                                    </span>
                                </div>

                                {ticketDetail.guestTicket && ticketDetail.customerEmail && (
                                    <p className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1.5 text-[11px] text-blue-600 dark:text-blue-300">
                                        Khách vãng lai — phản hồi của bạn sẽ tự động gửi qua Email tới{" "}
                                        <strong>{ticketDetail.customerEmail}</strong>
                                    </p>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-[11px]">
                                        {ticketDetail.lastStaffName ? (
                                            <span className="font-medium text-accentGold">
                                                Nhân viên đang/đã hỗ trợ: {ticketDetail.lastStaffName}
                                            </span>
                                        ) : (
                                            <span className="text-textMuted">Chưa có nhân viên phụ trách</span>
                                        )}
                                    </p>

                                    <div className="flex items-center gap-1.5">
                                        {[
                                            { key: "OPEN", label: "Mở" },
                                            { key: "IN_PROGRESS", label: "Đang xử lý" },
                                            { key: "CLOSED", label: "Đóng" },
                                        ].map((st) => (
                                            <button
                                                key={st.key}
                                                type="button"
                                                disabled={ticketDetail.status === st.key}
                                                onClick={() => onUpdateTicketStatus(ticketDetail.ticketId, st.key)}
                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                                                    ticketDetail.status === st.key
                                                        ? "bg-textPrimary text-primary"
                                                        : "border border-borderColor bg-primary text-textSecondary hover:text-textPrimary dark:bg-[#141414]"
                                                }`}
                                            >
                                                {st.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Initial Ticket Description */}
                            {ticketDetail.content && (
                                <div className="border-b border-borderColor bg-primary/60 px-4 py-2.5 shrink-0 max-h-32 overflow-y-auto dark:bg-[#141414]">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-textMuted mb-1">
                                        Mô tả chi tiết
                                    </p>
                                    <p className="text-xs sm:text-sm text-textPrimary whitespace-pre-wrap">
                                        {ticketDetail.content}
                                    </p>
                                    {ticketDetail.imageUrl && (
                                        <a
                                            href={ticketDetail.imageUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-1.5 inline-block text-xs font-semibold text-accentGold hover:underline"
                                        >
                                            Xem ảnh đính kèm
                                        </a>
                                    )}
                                </div>
                            )}

                            {/* Messages Thread */}
                            <div
                                ref={threadContainerRef}
                                onScroll={handleThreadScroll}
                                className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 custom-scrollbar"
                            >
                                {hasMoreMessages && (
                                    <div className="flex justify-center pb-1">
                                        <button
                                            type="button"
                                            onClick={loadMoreMessages}
                                            className="rounded-full border border-borderColor bg-primary px-3 py-1 text-xs font-medium text-textSecondary hover:text-textPrimary transition cursor-pointer dark:bg-[#141414]"
                                        >
                                            Xem tin nhắn cũ hơn
                                        </button>
                                    </div>
                                )}

                                {visibleMessages.map((m, idx) => {
                                    const isStaff = m.senderType === "STAFF";
                                    return (
                                        <div
                                            key={m.messageId || `${m.createdAt}-${idx}`}
                                            className={`flex ${isStaff ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                                                    isStaff
                                                        ? "border border-accentGold/35 bg-[#f4efe7] text-textPrimary dark:bg-[#22201d]"
                                                        : "border border-borderColor bg-primary text-textPrimary dark:bg-[#141414]"
                                                }`}
                                            >
                                                <p
                                                    className={`text-[10px] font-bold mb-1 ${
                                                        isStaff ? "text-accentGold" : "text-textSecondary"
                                                    }`}
                                                >
                                                    {isStaff ? m.senderName : ticketDetail.customerName}
                                                </p>
                                                {m.content && (
                                                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                                                )}
                                                {m.imageUrl && (
                                                    <a
                                                        href={m.imageUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="block mt-2"
                                                    >
                                                        <img
                                                            src={m.imageUrl}
                                                            alt="attachment"
                                                            className="max-w-full max-h-48 rounded-xl border border-borderColor object-cover"
                                                        />
                                                    </a>
                                                )}
                                                <p className="text-[10px] mt-1 text-textMuted">
                                                    {formatDateTime(m.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Reply Composer */}
                            <div className="border-t border-borderColor p-3 sm:p-4 shrink-0 bg-primary/40 dark:bg-[#141414]">
                                {ticketDetail.status === "CLOSED" ? (
                                    <p className="text-xs text-textMuted text-center py-1">
                                        Yêu cầu này đã đóng, không thể trả lời thêm.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {replyImagePreview && (
                                            <div className="relative inline-block">
                                                <img
                                                    src={replyImagePreview}
                                                    alt="preview"
                                                    className="h-16 w-16 rounded-xl object-cover border border-borderColor"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={removeReplyImage}
                                                    aria-label="Gỡ ảnh đính kèm"
                                                    className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-rose-600 text-white text-xs flex items-center justify-center cursor-pointer"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex items-end gap-2">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                ref={replyFileInputRef}
                                                onChange={handleReplyImageSelect}
                                                className="hidden"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => replyFileInputRef.current?.click()}
                                                title="Đính kèm ảnh"
                                                aria-label="Đính kèm ảnh"
                                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-borderColor bg-white text-textSecondary hover:border-accentGold hover:text-accentGold transition-colors cursor-pointer dark:bg-[#1a1a1a]"
                                            >
                                                <ImagePlus size={18} />
                                            </button>

                                            <textarea
                                                rows={2}
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                                                        e.preventDefault();
                                                        void handleSubmitReply();
                                                    }
                                                }}
                                                placeholder="Nhập nội dung phản hồi cho khách..."
                                                className="flex-1 rounded-xl border border-borderColor bg-white px-3 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted resize-none focus:outline-none focus:border-accentGold dark:bg-[#1a1a1a]"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => void handleSubmitReply()}
                                                disabled={sendingReply || (!replyText.trim() && !replyImage)}
                                                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-accentGold px-3.5 sm:px-4 text-xs font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                                            >
                                                {sendingReply ? (
                                                    <Loader2 size={14} className="animate-spin" />
                                                ) : (
                                                    <Send size={14} />
                                                )}
                                                <span className="hidden sm:inline">
                                                    {uploadingImage ? "Đang tải ảnh..." : sendingReply ? "Đang gửi..." : "Gửi"}
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
