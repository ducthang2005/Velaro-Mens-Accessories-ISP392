// File: src/pages/customer/MySupportTickets.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Trash2,
    Plus,
    Search,
    Headset,
    Info,
    ChevronDown,
    ChevronUp,
    ImagePlus,
    Send,
    ArrowLeft,
    X,
    MessageSquareText,
    CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/common/ConfirmModal";
import supportService from "../../services/supportService";
import useChatWindow from "../../hooks/useChatWindow";

const STATUS_FILTERS = [
    { id: "ALL", label: "Tất cả" },
    { id: "OPEN", label: "Đang mở" },
    { id: "IN_PROGRESS", label: "Đang xử lý" },
    { id: "CLOSED", label: "Đã đóng" },
];

const statusInfo = (status) => {
    switch (status) {
        case "OPEN":
            return {
                label: "Đang mở",
                badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
                dot: "bg-rose-500",
                iconWrap: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
            };
        case "IN_PROGRESS":
            return {
                label: "Đang xử lý",
                badge: "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30",
                dot: "bg-amber-500",
                iconWrap: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
            };
        case "CLOSED":
            return {
                label: "Đã đóng",
                badge: "bg-tertiary text-textSecondary border-borderColor",
                dot: "bg-textMuted",
                iconWrap: "bg-tertiary text-textSecondary",
            };
        default:
            return {
                label: status || "—",
                badge: "bg-tertiary text-textSecondary border-borderColor",
                dot: "bg-textMuted",
                iconWrap: "bg-tertiary text-textSecondary",
            };
    }
};

const formatShortDateTime = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return "";
    const time = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const day = d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
    return `${time} · ${day}`;
};

const formatTimeOnly = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
};

const formatDayLabel = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

const getDayKey = (dt) => {
    if (!dt) return "";
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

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
    const [showCloseConfirm, setShowCloseConfirm] = useState(false);

    // Local UI state for sidebar filtering & collapsible ticket context
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [expandedContext, setExpandedContext] = useState(false);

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

    useEffect(() => {
        loadTickets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Mở sẵn modal tạo ticket nếu điều hướng tới từ AI chatbox
    useEffect(() => {
        if (location.state?.openCreate) {
            setShowCreateModal(true);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, location.pathname, navigate]);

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
        setExpandedContext(false);
        setLoadingDetail(true);
        setDetail(null);
        try {
            const r = await fetch(`/api/support/tickets/${id}/detail`, { headers });
            if (!r.ok) throw new Error("Không tải được chi tiết yêu cầu");
            setDetail(await r.json());
        } catch (e) {
            console.error(e);
            toast.error(e.message || "Không tải được chi tiết yêu cầu");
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
            toast.error(e.message || "Gửi tin nhắn thất bại");
        } finally {
            setSending(false);
            setUploadingImage(false);
        }
    };

    const handleConfirmCloseTicket = async () => {
        if (!detail || closing) return;
        setClosing(true);
        try {
            const r = await fetch(`/api/support/tickets/${detail.ticketId}/close`, {
                method: "PUT",
                headers,
            });
            if (!r.ok) throw new Error("Đóng yêu cầu thất bại");
            setShowCloseConfirm(false);
            toast.success("Đã đóng yêu cầu hỗ trợ.");
            refreshDetailSilently(detail.ticketId);
            await loadTickets();
        } catch (e) {
            toast.error(e.message || "Đóng yêu cầu thất bại");
        } finally {
            setClosing(false);
        }
    };

    const closedTicketsCount = tickets.filter((t) => t.status === "CLOSED").length;

    const filteredTickets = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return tickets.filter((t) => {
            if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
            if (!q) return true;
            return (
                (t.title || "").toLowerCase().includes(q) ||
                (t.lastMessagePreview || "").toLowerCase().includes(q) ||
                (t.orderCode ? String(t.orderCode).toLowerCase().includes(q) : false)
            );
        });
    }, [tickets, searchQuery, statusFilter]);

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

                if (errData && errData.error) {
                    const fullError = errData.error;
                    const cleanMessage = fullError.replace(/^[0-9]+ [A-Z_]+ /, "").replace(/"/g, "");
                    setCreateError(cleanMessage);
                } else {
                    setCreateError("Gửi yêu cầu thất bại");
                }

                setCreating(false);
                return;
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

    const hasActiveFilter = searchQuery.trim() !== "" || statusFilter !== "ALL";
    const inputStyle =
        "w-full rounded-xl border border-borderColor bg-secondary/35 px-3.5 py-2.5 text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:ring-2 focus:ring-accentGold/15 transition outline-none";

    return (
        <div className="min-h-screen bg-primary px-4 sm:px-6 lg:px-8 py-6 sm:py-8 text-textPrimary transition-colors duration-300">
            <div className="max-w-6xl mx-auto">
                {/* Page Header */}
                <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accentGold mb-1">
                            Trung tâm hỗ&nbsp;trợ
                        </p>
                        <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-textPrimary text-balance">
                            Yêu cầu hỗ trợ của&nbsp;tôi
                        </h1>
                        <p className="text-xs sm:text-sm text-textSecondary mt-1 text-pretty">
                            Theo dõi và trao đổi trực tiếp với đội ngũ Velaro&nbsp;Support.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreateModal(true)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accentGold px-4 py-2.5 text-xs sm:text-sm font-semibold text-white dark:text-black hover:bg-accentHover transition shadow-xs cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                        <Plus size={16} />
                        <span>Yêu cầu mới</span>
                    </button>
                </div>

                {/* Unified 2-Column Inbox Shell */}
                <div className="rounded-2xl border border-borderColor bg-primary shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgb(0,0,0,0.35)] overflow-hidden flex flex-col md:flex-row h-[calc(100vh-200px)] min-h-[540px] max-h-[820px]">
                    {/* Left Sidebar: Conversation List */}
                    <aside
                        className={`${
                            selectedId ? "hidden md:flex" : "flex"
                        } w-full md:w-80 lg:w-[340px] shrink-0 md:border-r border-borderColor/80 bg-primary flex-col min-h-0`}
                    >
                        {/* Sidebar Header, Search & Filters */}
                        <div className="p-4 border-b border-borderColor/70 space-y-3 shrink-0">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <h2 className="font-bold text-base text-textPrimary">Hội thoại</h2>
                                    <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-md bg-secondary border border-borderColor/70 text-[11px] font-semibold text-textSecondary">
                                        {tickets.length}
                                    </span>
                                </div>
                            </div>

                            <div className="relative">
                                <Search className="w-4 h-4 text-textMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Tìm kiếm yêu cầu..."
                                    className="w-full rounded-xl border border-borderColor bg-secondary/30 pl-9 pr-8 py-2 text-xs sm:text-sm text-textPrimary placeholder:text-textMuted focus:border-accentGold focus:bg-primary focus:ring-2 focus:ring-accentGold/15 transition outline-none"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Xóa từ khóa tìm kiếm"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary transition cursor-pointer"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                {STATUS_FILTERS.map((f) => {
                                    const active = statusFilter === f.id;
                                    return (
                                        <button
                                            key={f.id}
                                            type="button"
                                            onClick={() => setStatusFilter(f.id)}
                                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                                                active
                                                    ? "bg-textPrimary text-primary border-textPrimary"
                                                    : "bg-primary text-textSecondary border-borderColor hover:border-borderHover hover:text-textPrimary"
                                            }`}
                                        >
                                            {f.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Conversation Items */}
                        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2.5 space-y-2">
                            {loadingList ? (
                                <p className="text-center text-textSecondary py-10 text-sm">Đang tải...</p>
                            ) : tickets.length === 0 ? (
                                <div className="text-center py-10 px-4 space-y-2">
                                    <p className="text-sm font-medium text-textPrimary">Chưa có yêu cầu nào</p>
                                    <p className="text-xs text-textSecondary text-pretty">
                                        Nhấn &ldquo;Yêu cầu mới&rdquo; để bắt đầu trao đổi với Velaro&nbsp;Support.
                                    </p>
                                </div>
                            ) : filteredTickets.length === 0 ? (
                                <div className="text-center py-10 px-4 space-y-3">
                                    <p className="text-xs sm:text-sm text-textSecondary text-pretty">
                                        Không tìm thấy cuộc trò chuyện phù&nbsp;hợp.
                                    </p>
                                    {hasActiveFilter && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearchQuery("");
                                                setStatusFilter("ALL");
                                            }}
                                            className="text-xs font-semibold text-accentGold hover:underline cursor-pointer whitespace-nowrap"
                                        >
                                            Xóa bộ lọc
                                        </button>
                                    )}
                                </div>
                            ) : (
                                filteredTickets.map((t) => {
                                    const info = statusInfo(t.status);
                                    const isActive = selectedId === t.ticketId;
                                    return (
                                        <div
                                            key={t.ticketId}
                                            className={`relative group rounded-xl border transition-all ${
                                                isActive
                                                    ? "border-accentGold/55 border-l-[3px] border-l-accentGold bg-accentGold/10 shadow-xs"
                                                    : "border-borderColor/70 bg-secondary/20 hover:bg-secondary/55 hover:border-borderHover"
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => openDetail(t.ticketId)}
                                                className="w-full text-left p-3 pr-9 flex items-start gap-2.5 cursor-pointer"
                                            >
                                                <span
                                                    className={`flex h-9 w-9 rounded-full shrink-0 items-center justify-center mt-0.5 ${info.iconWrap}`}
                                                >
                                                    <Headset size={16} />
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                                            <span
                                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${info.badge}`}
                                                            >
                                                                <span className={`w-1.5 h-1.5 rounded-full ${info.dot}`} />
                                                                {info.label}
                                                            </span>
                                                            {t.source === "CONTACT_FORM" && (
                                                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-accentGold/15 text-accentGold border border-accentGold/25 whitespace-nowrap">
                                                                    Liên hệ
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] text-textMuted shrink-0 whitespace-nowrap">
                                                            {formatShortDateTime(t.lastMessageAt || t.createdAt)}
                                                        </span>
                                                    </div>

                                                    <p className="text-sm font-semibold text-textPrimary line-clamp-1">
                                                        {t.title}
                                                    </p>
                                                    {t.lastMessagePreview && (
                                                        <p className="text-xs text-textSecondary line-clamp-1 mt-0.5">
                                                            {t.lastMessagePreview}
                                                        </p>
                                                    )}
                                                    {t.orderCode && (
                                                        <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-secondary text-[10px] font-semibold text-textSecondary border border-borderColor/70 whitespace-nowrap">
                                                            #{t.orderCode}
                                                        </span>
                                                    )}
                                                </div>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setDeleteTarget({ type: "single", ticket: t });
                                                }}
                                                title="Xóa đoạn chat này"
                                                aria-label="Xóa đoạn chat này"
                                                className="absolute right-2 bottom-2 p-1.5 rounded-lg text-textMuted hover:text-rose-500 hover:bg-rose-500/10 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition cursor-pointer"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Sidebar Footer: Bulk Delete Closed */}
                        {!loadingList && closedTicketsCount > 0 && (
                            <div className="px-4 py-3 border-t border-borderColor/70 bg-secondary/25 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget({ type: "closed" })}
                                    className="w-full inline-flex items-center justify-center md:justify-start gap-2 text-xs font-medium text-textSecondary hover:text-rose-500 transition cursor-pointer whitespace-nowrap"
                                >
                                    <Trash2 size={13} />
                                    <span>Xóa các cuộc trò chuyện đã đóng ({closedTicketsCount})</span>
                                </button>
                            </div>
                        )}
                    </aside>

                    {/* Right Chat Window */}
                    <section
                        className={`${
                            selectedId ? "flex" : "hidden md:flex"
                        } flex-1 min-w-0 flex-col bg-primary min-h-0`}
                    >
                        {!selectedId ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accentGold/30 bg-accentGold/10 text-accentGold mb-4">
                                    <MessageSquareText size={26} />
                                </div>
                                <h3 className="text-lg font-bold text-textPrimary text-balance">
                                    Chọn một cuộc hội&nbsp;thoại
                                </h3>
                                <p className="text-xs sm:text-sm text-textSecondary mt-1.5 max-w-xs text-pretty">
                                    Chọn yêu cầu ở danh sách bên trái để xem lịch sử trao đổi hoặc tạo yêu cầu hỗ&nbsp;trợ mới.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(true)}
                                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-accentGold px-4 py-2.5 text-xs font-semibold text-white dark:text-black hover:bg-accentHover transition shadow-xs cursor-pointer whitespace-nowrap"
                                >
                                    <Plus size={15} />
                                    <span>Tạo yêu cầu mới</span>
                                </button>
                            </div>
                        ) : loadingDetail ? (
                            <div className="flex-1 flex items-center justify-center text-sm text-textSecondary">
                                Đang tải cuộc trò chuyện...
                            </div>
                        ) : detail ? (
                            <>
                                {/* Chat Header */}
                                <div className="px-4 sm:px-5 py-3.5 border-b border-borderColor/80 bg-primary flex items-center justify-between gap-3 shrink-0">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedId(null);
                                                setDetail(null);
                                            }}
                                            aria-label="Quay lại danh sách"
                                            className="md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-borderColor text-textSecondary hover:text-textPrimary transition cursor-pointer"
                                        >
                                            <ArrowLeft size={16} />
                                        </button>

                                        <div className="h-10 w-10 rounded-full bg-accentGold text-white dark:text-black font-luxury font-bold text-base flex items-center justify-center shrink-0 shadow-xs">
                                            V
                                        </div>

                                        <div className="min-w-0">
                                            <h2 className="font-semibold text-sm sm:text-base text-textPrimary truncate">
                                                {detail.title}
                                            </h2>
                                            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-textSecondary flex-wrap">
                                                {detail.orderCode && (
                                                    <span className="px-1.5 py-0.5 rounded bg-secondary border border-borderColor/70 font-semibold text-textPrimary whitespace-nowrap">
                                                        #{detail.orderCode}
                                                    </span>
                                                )}
                                                <span className="truncate">
                                                    {detail.orderCode ? "· " : ""}
                                                    {detail.status === "CLOSED"
                                                        ? "Yêu cầu đã đóng"
                                                        : "Velaro Support đang hỗ trợ"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        {(() => {
                                            const info = statusInfo(detail.status);
                                            return (
                                                <span
                                                    className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${info.badge}`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${info.dot}`} />
                                                    {info.label}
                                                </span>
                                            );
                                        })()}
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget({ type: "single", ticket: detail })}
                                            className="h-9 w-9 rounded-xl border border-borderColor bg-secondary/40 text-textSecondary hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 flex items-center justify-center transition cursor-pointer"
                                            title="Xóa đoạn chat này"
                                            aria-label="Xóa đoạn chat này"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>

                                {/* Collapsible Context Strip */}
                                {(detail.content || detail.imageUrl) && (
                                    <div className="border-b border-borderColor/70 bg-secondary/45 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setExpandedContext((prev) => !prev)}
                                            className="w-full px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-secondary/75 transition cursor-pointer"
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Info size={15} className="text-accentGold shrink-0" />
                                                <p className="text-xs text-textSecondary truncate">
                                                    <span className="font-semibold text-textPrimary">
                                                        Mô tả ban đầu:{" "}
                                                    </span>
                                                    {detail.content || "Có ảnh đính kèm"}
                                                </p>
                                            </div>
                                            <span className="text-textMuted shrink-0">
                                                {expandedContext ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                            </span>
                                        </button>
                                        {expandedContext && (
                                            <div className="px-4 sm:px-5 pb-3.5 pt-0.5 text-xs sm:text-sm text-textPrimary whitespace-pre-wrap max-h-40 overflow-y-auto custom-scrollbar space-y-2">
                                                {detail.content && <p>{detail.content}</p>}
                                                {detail.imageUrl && (
                                                    <a
                                                        href={detail.imageUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-block"
                                                    >
                                                        <img
                                                            src={detail.imageUrl}
                                                            alt="Ảnh mô tả ban đầu"
                                                            className="max-h-28 rounded-lg border border-borderColor object-cover hover:opacity-90 transition"
                                                        />
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Message Thread */}
                                <div
                                    ref={chatContainerRef}
                                    onScroll={handleChatScroll}
                                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-4 sm:px-6 py-4 space-y-3 bg-primary/50"
                                >
                                    {hasMoreMessages && (
                                        <div className="flex justify-center pb-1">
                                            <button
                                                type="button"
                                                onClick={loadMoreMessages}
                                                className="px-3 py-1 rounded-full text-xs font-medium bg-secondary border border-borderColor text-textSecondary hover:text-textPrimary hover:border-borderHover transition cursor-pointer whitespace-nowrap"
                                            >
                                                Xem tin nhắn cũ hơn
                                            </button>
                                        </div>
                                    )}

                                    {visibleMessages.map((m, idx) => {
                                        const isStaff = m.senderType === "STAFF";
                                        const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
                                        const dayKey = getDayKey(m.createdAt);
                                        const showDayDivider = dayKey && dayKey !== getDayKey(prevMsg?.createdAt);

                                        return (
                                            <div key={m.messageId} className="space-y-3">
                                                {showDayDivider && (
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="flex-1 h-px bg-borderColor/70" />
                                                        <span className="text-[11px] font-medium text-textMuted whitespace-nowrap">
                                                            {formatDayLabel(m.createdAt)}
                                                        </span>
                                                        <div className="flex-1 h-px bg-borderColor/70" />
                                                    </div>
                                                )}

                                                {isStaff ? (
                                                    <div className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[78%]">
                                                        <div className="h-7 w-7 rounded-full bg-accentGold text-white dark:text-black font-luxury font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                                                            V
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="rounded-2xl rounded-tl-sm border border-borderColor bg-secondary/35 dark:bg-secondary px-4 py-2.5 text-sm text-textPrimary shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                                                                <span className="inline-block rounded-md bg-accentGold/12 px-2 py-0.5 text-[10px] font-semibold text-accentGold mb-1.5 whitespace-nowrap">
                                                                    {m.senderName} · Velaro Support
                                                                </span>
                                                                {m.content && (
                                                                    <p className="whitespace-pre-wrap leading-relaxed break-words">
                                                                        {m.content}
                                                                    </p>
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
                                                                            className="max-w-full max-h-52 rounded-xl border border-borderColor object-cover"
                                                                        />
                                                                    </a>
                                                                )}
                                                            </div>
                                                            <p className="text-[10px] text-textMuted mt-1 ml-1">
                                                                {formatTimeOnly(m.createdAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-end max-w-[85%] sm:max-w-[78%] ml-auto">
                                                        <div className="rounded-2xl rounded-br-sm bg-accentGold text-white px-4 py-2.5 text-sm shadow-xs">
                                                            {m.content && (
                                                                <p className="whitespace-pre-wrap leading-relaxed break-words">
                                                                    {m.content}
                                                                </p>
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
                                                                        className="max-w-full max-h-52 rounded-xl border border-white/20 object-cover"
                                                                    />
                                                                </a>
                                                            )}
                                                        </div>
                                                        <p className="text-[10px] text-textMuted mt-1 mr-1">
                                                            {formatTimeOnly(m.createdAt)}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Unified Composer Dock */}
                                <div className="px-4 sm:px-5 py-3.5 border-t border-borderColor/80 bg-primary shrink-0">
                                    {detail.status === "CLOSED" ? (
                                        <p className="text-xs text-textSecondary text-center py-1 text-pretty">
                                            Yêu cầu hỗ trợ này đã được đóng.
                                        </p>
                                    ) : (
                                        <div>
                                            {replyImagePreview && (
                                                <div className="relative inline-block mb-2.5">
                                                    <img
                                                        src={replyImagePreview}
                                                        alt="preview"
                                                        className="h-16 w-16 rounded-xl object-cover border border-borderColor shadow-xs"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={removeReplyImage}
                                                        aria-label="Xóa ảnh đính kèm"
                                                        className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow cursor-pointer"
                                                    >
                                                        <X size={11} />
                                                    </button>
                                                </div>
                                            )}

                                            <div className="flex items-end gap-2 rounded-2xl border border-borderColor bg-secondary/30 px-2.5 py-2 focus-within:border-accentGold focus-within:bg-primary focus-within:ring-2 focus-within:ring-accentGold/15 transition">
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
                                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-textSecondary hover:bg-secondary hover:text-accentGold transition cursor-pointer"
                                                    title="Đính kèm ảnh"
                                                    aria-label="Đính kèm ảnh"
                                                >
                                                    <ImagePlus size={18} />
                                                </button>

                                                <textarea
                                                    rows={1}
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
                                                    className="flex-1 max-h-28 bg-transparent py-2 px-1 text-sm resize-none focus:outline-none text-textPrimary placeholder:text-textMuted"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={sendReply}
                                                    disabled={sending || (!replyText.trim() && !replyImage)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-accentGold px-4 py-2 text-xs font-semibold text-white dark:text-black hover:bg-accentHover disabled:opacity-45 transition cursor-pointer whitespace-nowrap shrink-0"
                                                >
                                                    <Send size={13} />
                                                    <span>
                                                        {uploadingImage
                                                            ? "Đang tải..."
                                                            : sending
                                                                ? "Đang gửi..."
                                                                : "Gửi"}
                                                    </span>
                                                </button>
                                            </div>

                                            <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px]">
                                                <span className="hidden sm:inline text-textMuted">
                                                    Enter để gửi · Shift + Enter xuống dòng
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCloseConfirm(true)}
                                                    disabled={closing}
                                                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/50 transition disabled:opacity-40 cursor-pointer whitespace-nowrap"
                                                >
                                                    <CheckCircle2 size={14} />
                                                    <span>{closing ? "Đang đóng..." : "Kết thúc & đóng yêu cầu"}</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : null}
                    </section>
                </div>
            </div>

            {/* Modal tạo ticket mới */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) closeCreateModal();
                    }}
                >
                    <div className="w-full max-w-lg bg-primary rounded-2xl border border-borderColor shadow-2xl p-6 sm:p-7">
                        <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-borderColor/80">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accentGold mb-0.5">
                                    Hỗ trợ khách&nbsp;hàng
                                </p>
                                <h2 className="text-lg font-bold text-textPrimary text-balance">
                                    Gửi yêu cầu hỗ trợ&nbsp;mới
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={closeCreateModal}
                                aria-label="Đóng"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-textSecondary hover:bg-secondary hover:text-textPrimary transition cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {createError && (
                            <div className="mb-4 text-xs text-rose-600 dark:text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                                {createError}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5">
                                    Tiêu đề vấn đề *
                                </label>
                                <input
                                    type="text"
                                    value={createForm.title}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
                                    placeholder="VD: Đơn hàng bị giao sai sản phẩm"
                                    className={inputStyle}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5">
                                    Mô tả chi tiết *
                                </label>
                                <textarea
                                    rows={4}
                                    value={createForm.content}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, content: e.target.value }))}
                                    placeholder="Mô tả cụ thể vấn đề bạn gặp phải..."
                                    className={`${inputStyle} resize-none`}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5">
                                    Mã đơn hàng liên quan (nếu có)
                                </label>
                                <input
                                    type="text"
                                    value={createForm.orderId}
                                    onChange={(e) => setCreateForm((p) => ({ ...p, orderId: e.target.value }))}
                                    placeholder="VD: 1024"
                                    className={inputStyle}
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-textSecondary mb-1.5">
                                    Ảnh đính kèm (nếu có)
                                </label>
                                {createForm.imageUrl ? (
                                    <div className="relative inline-block">
                                        <img
                                            src={createForm.imageUrl}
                                            alt="preview"
                                            className="h-20 w-20 rounded-xl object-cover border border-borderColor"
                                        />
                                        <button
                                            type="button"
                                            onClick={removeCreateImage}
                                            aria-label="Xóa ảnh đính kèm"
                                            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow cursor-pointer"
                                        >
                                            <X size={11} />
                                        </button>
                                    </div>
                                ) : (
                                    <input
                                        type="file"
                                        accept="image/*"
                                        ref={createFileInputRef}
                                        onChange={handleCreateImageUpload}
                                        className="w-full text-xs sm:text-sm text-textSecondary file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-accentGold/12 file:text-accentGold hover:file:bg-accentGold/20 file:cursor-pointer"
                                    />
                                )}
                                {creatingImage && (
                                    <p className="text-xs text-textSecondary mt-1.5">Đang tải ảnh...</p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-borderColor/80">
                            <button
                                type="button"
                                onClick={closeCreateModal}
                                className="rounded-xl border border-borderColor bg-primary px-5 py-2.5 text-xs font-semibold text-textPrimary hover:bg-secondary transition cursor-pointer whitespace-nowrap"
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                onClick={createTicket}
                                disabled={
                                    creating ||
                                    creatingImage ||
                                    !createForm.title.trim() ||
                                    !createForm.content.trim()
                                }
                                className="rounded-xl bg-accentGold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white dark:text-black hover:bg-accentHover disabled:opacity-45 transition cursor-pointer whitespace-nowrap"
                            >
                                {creating ? "Đang gửi..." : "Gửi yêu cầu"}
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
                loading={deleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    if (!deleting) setDeleteTarget(null);
                }}
            />

            {/* Modal xác nhận đóng yêu cầu hỗ trợ */}
            <ConfirmModal
                isOpen={showCloseConfirm}
                title="Đóng yêu cầu hỗ trợ?"
                message="Sau khi đóng, bạn sẽ không thể gửi thêm tin nhắn trong cuộc trò chuyện này."
                confirmText={closing ? "Đang đóng..." : "Đóng yêu cầu"}
                cancelText="Hủy"
                loading={closing}
                onConfirm={handleConfirmCloseTicket}
                onCancel={() => {
                    if (!closing) setShowCloseConfirm(false);
                }}
            />
        </div>
    );
}
