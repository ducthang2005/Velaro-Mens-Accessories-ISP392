// File: src/pages/staff/Dashboard.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import useChatWindow from "../../hooks/useChatWindow";
import { useLocation, Link } from "react-router-dom";
import supportService from "../../services/supportService";
import { 
    Search, 
    Calendar, 
    Filter, 
    RotateCcw, 
    ChevronLeft, 
    ChevronRight, 
    ChevronsLeft, 
    ChevronsRight, 
    X, 
    ArrowUpDown,
    Loader2,
    RefreshCw
} from "lucide-react";

const statusInfo = (status) => {
    if (!status) return { label: "Không xác định", color: "bg-gray-500/10 text-textSecondary border-gray-500/20" };
    const s = status.toLowerCase();
    switch (s) {
        case "pending": return { label: "Chờ xác nhận", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "processing": return { label: "Đang xử lý", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" };
        case "paid": return { label: "Đã thanh toán", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" };
        case "confirmed": return { label: "Đã xác nhận", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" };
        case "shipping": return { label: "Đang giao hàng", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
        case "delivered":
        case "completed": return { label: "Hoàn thành", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
        case "cancelled": return { label: "Đã hủy", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        case "returning": return { label: "Đang hoàn trả", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
        case "returned": return { label: "Hoàn trả thành công", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
        default: return { label: status, color: "bg-gray-500/10 text-textSecondary border-gray-500/20" };
    }
};

const ticketStatusInfo = (status) => {
    switch (status) {
        case "OPEN": return { label: "Đang mở", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        case "IN_PROGRESS": return { label: "Đang xử lý", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "CLOSED": return { label: "Đã đóng", color: "bg-gray-500/10 text-textSecondary border-gray-500/20" };
        default: return { label: status || "—", color: "bg-gray-500/10 text-textSecondary border-gray-500/20" };
    }
};

const returnStatusInfo = (status) => {
    switch (status) {
        case "pending": return { label: "Chờ duyệt", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" };
        case "approved": return { label: "Đã duyệt", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" };
        case "rejected": return { label: "Đã từ chối", color: "bg-red-500/10 text-red-400 border-red-500/20" };
        case "returning": return { label: "Đang hoàn trả", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" };
        case "received": return { label: "Đã nhận hàng", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" };
        case "refunded": return { label: "Hoàn trả thành công", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
        default: return { label: status || "—", color: "bg-gray-500/10 text-textSecondary border-gray-500/20" };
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
    const location = useLocation();

    // Đồng bộ tab từ URL endpoint
    const tab = useMemo(() => {
        const path = location.pathname.toLowerCase();
        if (path.includes("/staff/support")) return "support";
        if (path.includes("/staff/returns")) return "returns";
        return "orders";
    }, [location.pathname]);
    const [statusFilter, setStatusFilter] = useState("all");
    const [loadingDetail, setLoadingDetail] = useState(false);

    // Filter & Search states for Orders
    const [searchQuery, setSearchQuery] = useState("");
    const [datePreset, setDatePreset] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Pagination states for Returns
    const [returnCurrentPage, setReturnCurrentPage] = useState(1);
    const [returnPageSize, setReturnPageSize] = useState(10);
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
    const {
        containerRef: threadContainerRef,
        visibleMessages,
        hasMore: hasMoreMessages,
        loadMore: loadMoreMessages,
        handleScroll: handleThreadScroll,
    } = useChatWindow(ticketDetail?.messages, selectedTicketId, 30);
    const replyFileInputRef = useRef(null);

    // Return request state
    const [returns, setReturns] = useState([]);
    const [returnStatusFilter, setReturnStatusFilter] = useState("all");
    const [selectedReturnId, setSelectedReturnId] = useState(null);
    const [returnDetail, setReturnDetail] = useState(null);
    const [processingReturn, setProcessingReturn] = useState(false);
    const [refundCode, setRefundCode] = useState("");

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    const [loadingDashboard, setLoadingDashboard] = useState(true);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [loadingReturns, setLoadingReturns] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const hasMountedReturnsRef = useRef(false);

    const loadOrders = ({ silent = false } = {}) => {
        if (!silent) setLoadingOrders(true);
        return fetch(`${API_BASE_URL}/orders/manager/all`, { headers })
            .then((r) => {
                if (r.status === 401 || r.status === 403) {
                    localStorage.clear();
                    window.location.href = "/login";
                    return [];
                }
                return r.json();
            })
            .then(data => {
                const list = Array.isArray(data) ? data : [];
                setOrders(list);
                return list;
            })
            .catch((e) => {
                console.error(e);
                return [];
            })
            .finally(() => {
                if (!silent) setLoadingOrders(false);
            });
    };

    const loadTickets = ({ silent = false } = {}) => {
        if (!silent) setLoadingTickets(true);
        return fetch(`${API_BASE_URL}/support/tickets`, { headers })
            .then((r) => {
                if (r.status === 401 || r.status === 403) return [];
                return r.json();
            })
            .then(data => {
                const list = Array.isArray(data) ? data : [];
                setTickets(prev => JSON.stringify(prev) === JSON.stringify(list) ? prev : list);
                return list;
            })
            .catch((e) => {
                console.error(e);
                return [];
            })
            .finally(() => {
                if (!silent) setLoadingTickets(false);
            });
    };

    const loadReturns = ({ silent = false } = {}) => {
        if (!silent) setLoadingReturns(true);
        const url = returnStatusFilter === "all"
            ? `${API_BASE_URL}/staff/returns`
            : `${API_BASE_URL}/staff/returns?status=${returnStatusFilter}`;
        return fetch(url, { headers })
            .then((r) => {
                if (r.status === 401 || r.status === 403) return [];
                return r.json();
            })
            .then((data) => {
                const list = Array.isArray(data) ? data : [];
                setReturns(list);
                return list;
            })
            .catch((e) => {
                console.error(e);
                return [];
            })
            .finally(() => {
                if (!silent) setLoadingReturns(false);
            });
    };

    const handleRefreshDashboard = () => {
        setIsRefreshing(true);
        Promise.all([
            loadOrders({ silent: orders.length > 0 }),
            loadTickets({ silent: tickets.length > 0 }),
            loadReturns({ silent: returns.length > 0 })
        ]).finally(() => setIsRefreshing(false));
    };

    // Load initial data concurrently using Promise.all for maximum speed
    useEffect(() => {
        setLoadingDashboard(true);
        Promise.all([loadOrders(), loadTickets(), loadReturns()])
            .finally(() => setLoadingDashboard(false));
    }, []);

    // Reload returns when status filter changes
    useEffect(() => {
        if (!hasMountedReturnsRef.current) {
            hasMountedReturnsRef.current = true;
            return;
        }
        loadReturns();
    }, [returnStatusFilter]);

    // Đồng bộ trạng thái đơn hàng và phương thức thanh toán vào chi tiết khi danh sách cập nhật
    useEffect(() => {
        setOrderDetail(prev => {
            if (!prev || !selectedOrder) return prev;
            const updatedOrder = orders.find(o => o.orderId === selectedOrder);
            if (updatedOrder && (updatedOrder.orderStatus !== prev.orderStatus || updatedOrder.paymentMethod !== prev.paymentMethod)) {
                return {
                    ...prev,
                    orderStatus: updatedOrder.orderStatus,
                    paymentMethod: updatedOrder.paymentMethod
                };
            }
            return prev;
        });
    }, [orders, selectedOrder]);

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
            const data = await r.json();
            setTicketDetail(data || null);
        } catch (e) {
            console.error(e);
            alert(e.message || "Không tải được chi tiết yêu cầu hỗ trợ");
        } finally {
            setLoadingTicketDetail(false);
        }
    };

    const refreshTicketDetailSilently = async (ticketId) => {
        try {
            const r = await fetch(`${API_BASE_URL}/support/tickets/${ticketId}/detail`, { headers });
            if (r.ok) {
                const data = await r.json();
                setTicketDetail(prev => JSON.stringify(prev) === JSON.stringify(data || null) ? prev : (data || null));
            }
        } catch (e) {
            console.error("Lỗi khi tải lại tin nhắn ngầm:", e);
        }
    };

    // Tự động mở thẳng đoạn chat ticket khi điều hướng từ thông báo (?ticketId=... hoặc ?ticketTitle=...)
    useEffect(() => {
        if (tab !== "support" || tickets.length === 0 || !location.search) return;
        const params = new URLSearchParams(location.search);
        const targetId = params.get("ticketId");
        const targetTitle = params.get("ticketTitle");
        if (!targetId && !targetTitle) return;

        const matched = tickets.find((t) => {
            if (targetId && String(t.ticketId) === String(targetId)) return true;
            if (targetTitle && t.title && t.title.trim().toLowerCase() === targetTitle.trim().toLowerCase()) return true;
            return false;
        });

        if (matched && selectedTicketId !== matched.ticketId) {
            openTicketDetail(matched.ticketId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tab, tickets, location.search]);

    // Tự động load lại danh sách ticket và tin nhắn của ticket đang mở (polling mỗi 5s)
    useEffect(() => {
        const interval = setInterval(() => {
            loadTickets({ silent: true });
            if (selectedTicketId) {
                refreshTicketDetailSilently(selectedTicketId);
            }
        }, 5000);
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedTicketId]);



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
                const uploadData = await supportService.uploadImage(replyImage);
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
            refreshTicketDetailSilently(ticketDetail.ticketId);
            loadTickets();
        } catch (e) {
            alert(e.message);
        } finally {
            setSendingReply(false);
            setUploadingImage(false);
        }
    };

    const openReturnDetail = (r) => {
        setSelectedReturnId(r.returnId);
        setReturnDetail(r);
        setRefundCode("");
    };

    const handleApproveReturn = async (id) => {
        setProcessingReturn(true);
        try {
            const { toast } = await import('react-toastify');
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/approve`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Duyệt thất bại");
            toast.success("Đã duyệt yêu cầu trả hàng");
            loadReturns();
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "approved" } : prev);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message);
        } finally {
            setProcessingReturn(false);
        }
    };

    const handleRejectReturn = async (id) => {
        const rejectReason = window.prompt("Nhập lý do từ chối:");
        if (!rejectReason) return;
        setProcessingReturn(true);
        try {
            const { toast } = await import('react-toastify');
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/reject`, {
                method: "PUT", headers, body: JSON.stringify({ rejectReason }),
            });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Từ chối thất bại");
            toast.success("Đã từ chối yêu cầu trả hàng");
            loadReturns();
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "rejected", rejectReason } : prev);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message);
        } finally {
            setProcessingReturn(false);
        }
    };

    const handleMarkReturning = async (id) => {
        setProcessingReturn(true);
        try {
            const { toast } = await import('react-toastify');
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/returning`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Cập nhật thất bại");
            toast.success("Đã chuyển sang trạng thái Đang hoàn trả");
            loadReturns();
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "returning" } : prev);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message);
        } finally {
            setProcessingReturn(false);
        }
    };

    const handleMarkReceived = async (id) => {
        setProcessingReturn(true);
        try {
            const { toast } = await import('react-toastify');
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/received`, { method: "PUT", headers });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Cập nhật thất bại");
            toast.success("Đã xác nhận nhận hàng trả về");
            loadReturns();
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "received" } : prev);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message);
        } finally {
            setProcessingReturn(false);
        }
    };

    const handleConfirmRefund = async (id) => {
        if (!refundCode.trim()) {
            const { toast } = await import('react-toastify');
            toast.error("Vui lòng nhập mã giao dịch chuyển khoản hoàn tiền");
            return;
        }
        setProcessingReturn(true);
        try {
            const { toast } = await import('react-toastify');
            const r = await fetch(`${API_BASE_URL}/staff/returns/${id}/refund`, {
                method: "PUT", headers, body: JSON.stringify({ refundTransactionCode: refundCode }),
            });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || "Xác nhận hoàn tiền thất bại");
            toast.success("Hoàn trả thành công! Khách hàng đã nhận tiền.");
            setRefundCode("");
            loadReturns();
            setReturnDetail((prev) => prev ? { ...prev, returnStatus: "refunded" } : prev);
        } catch (e) {
            const { toast } = await import('react-toastify');
            toast.error(e.message);
        } finally {
            setProcessingReturn(false);
        }
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((o) => {
            // 1. Status filter
            if (statusFilter !== "all" && o.orderStatus?.toLowerCase() !== statusFilter.toLowerCase()) {
                return false;
            }

            // 2. Payment filter
            if (paymentFilter !== "all" && o.paymentMethod?.toLowerCase() !== paymentFilter.toLowerCase()) {
                return false;
            }

            // 3. Search query
            if (searchQuery.trim()) {
                const q = searchQuery.trim().toLowerCase();
                const matchCode = o.orderCode?.toLowerCase().includes(q);
                const matchTracking = o.trackingCode?.toLowerCase().includes(q);
                const matchCustomer = o.customerName?.toLowerCase().includes(q) || o.customerPhone?.includes(q);
                const matchItems = o.items?.some((it) => it.productName?.toLowerCase().includes(q));
                if (!matchCode && !matchTracking && !matchCustomer && !matchItems) {
                    return false;
                }
            }

            // 4. Date filtering
            if (o.createdAt) {
                const orderDate = new Date(o.createdAt);
                const getMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
                const getEndOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

                const now = new Date();
                const todayStart = getMidnight(now);
                const todayEnd = getEndOfDay(now);

                if (datePreset === "today") {
                    if (orderDate < todayStart || orderDate > todayEnd) return false;
                } else if (datePreset === "yesterday") {
                    const yesterday = new Date(now);
                    yesterday.setDate(now.getDate() - 1);
                    const yestStart = getMidnight(yesterday);
                    const yestEnd = getEndOfDay(yesterday);
                    if (orderDate < yestStart || orderDate > yestEnd) return false;
                } else if (datePreset === "last7days") {
                    const sevenDaysAgo = new Date(now);
                    sevenDaysAgo.setDate(now.getDate() - 7);
                    if (orderDate < getMidnight(sevenDaysAgo) || orderDate > todayEnd) return false;
                } else if (datePreset === "thismonth") {
                    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
                    if (orderDate < startOfMonth || orderDate > todayEnd) return false;
                } else if (datePreset === "custom") {
                    if (startDate) {
                        const start = new Date(startDate + "T00:00:00");
                        if (orderDate < start) return false;
                    }
                    if (endDate) {
                        const end = new Date(endDate + "T23:59:59");
                        if (orderDate > end) return false;
                    }
                }
            }

            return true;
        }).sort((a, b) => {
            if (sortBy === "oldest") {
                return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            }
            if (sortBy === "amount_desc") {
                return (Number(b.totalAmount) || 0) - (Number(a.totalAmount) || 0);
            }
            if (sortBy === "amount_asc") {
                return (Number(a.totalAmount) || 0) - (Number(b.totalAmount) || 0);
            }
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });
    }, [orders, statusFilter, paymentFilter, searchQuery, datePreset, startDate, endDate, sortBy]);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, paymentFilter, searchQuery, datePreset, startDate, endDate, sortBy, pageSize]);

    const totalOrders = filteredOrders.length;
    const totalPages = Math.ceil(totalOrders / pageSize) || 1;
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const paginatedOrders = useMemo(() => {
        const start = (safeCurrentPage - 1) * pageSize;
        return filteredOrders.slice(start, start + pageSize);
    }, [filteredOrders, safeCurrentPage, pageSize]);

    const handleResetFilters = () => {
        setSearchQuery("");
        setStatusFilter("all");
        setDatePreset("all");
        setStartDate("");
        setEndDate("");
        setPaymentFilter("all");
        setSortBy("newest");
        setCurrentPage(1);
    };

    const hasActiveFilters = 
        searchQuery.trim() !== "" ||
        statusFilter !== "all" ||
        datePreset !== "all" ||
        startDate !== "" ||
        endDate !== "" ||
        paymentFilter !== "all" ||
        sortBy !== "newest";

    const filteredReturns = useMemo(() => {
        return returnStatusFilter === "all"
            ? returns
            : returns.filter((r) => r.returnStatus?.toLowerCase() === returnStatusFilter.toLowerCase());
    }, [returns, returnStatusFilter]);

    useEffect(() => {
        setReturnCurrentPage(1);
    }, [returnStatusFilter, returnPageSize]);

    const totalReturns = filteredReturns.length;
    const totalReturnPages = Math.ceil(totalReturns / returnPageSize) || 1;
    const safeReturnCurrentPage = Math.min(returnCurrentPage, totalReturnPages);
    const paginatedReturns = useMemo(() => {
        const start = (safeReturnCurrentPage - 1) * returnPageSize;
        return filteredReturns.slice(start, start + returnPageSize);
    }, [filteredReturns, safeReturnCurrentPage, returnPageSize]);

    const openTickets = tickets.filter((t) => t.status === "OPEN").length;
    const pendingReturns = returns.filter((r) => r.returnStatus === "pending").length;

    return (
        <div className="min-h-screen bg-primary p-6 text-textPrimary">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-textPrimary tracking-wide">Bảng điều khiển Nhân viên</h1>
                        <p className="text-sm text-textSecondary mt-2">Quản lý đơn hàng và yêu cầu hỗ trợ</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {(loadingDashboard || isRefreshing) && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-accentGold/30 bg-accentGold/10 px-3 py-1.5 text-xs font-medium text-accentGold">
                                <Loader2 size={14} className="animate-spin" />
                                <span>{loadingDashboard ? "Đang tải dữ liệu..." : "Đang đồng bộ dữ liệu..."}</span>
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={handleRefreshDashboard}
                            disabled={loadingDashboard || isRefreshing}
                            className="inline-flex items-center gap-2 rounded-xl border border-borderColor bg-secondary px-3.5 py-2 text-xs font-semibold text-textPrimary shadow-sm transition-colors hover:border-accentGold hover:text-accentGold disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                        >
                            <RefreshCw size={14} className={loadingDashboard || isRefreshing ? "animate-spin text-accentGold" : ""} />
                            <span>{loadingDashboard ? "Đang tải..." : isRefreshing ? "Đang làm mới..." : "Làm mới"}</span>
                        </button>
                    </div>
                </div>

                {loadingDashboard && (
                    <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-accentGold/30 bg-accentGold/10 px-4 py-2.5 text-xs font-medium text-accentGold">
                        <Loader2 size={15} className="animate-spin shrink-0" />
                        <span>Đang tải dữ liệu đơn hàng, yêu cầu hỗ trợ và trả hàng từ máy chủ. Vui lòng đợi trong giây lát...</span>
                    </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    {[
                        { label: "Tổng đơn", value: orders.length, color: "text-textPrimary" },
                        { label: "Cần xử lý", value: orders.filter(o => ["pending", "paid"].includes(o.orderStatus?.toLowerCase())).length, color: "text-yellow-500" },
                        { label: "Đang giao", value: orders.filter(o => o.orderStatus?.toLowerCase() === "shipping").length, color: "text-purple-400" },
                        { label: "Ticket chưa xử lý", value: openTickets, color: "text-red-400" },
                        { label: "Chờ duyệt trả hàng", value: pendingReturns, color: "text-orange-400" },
                    ].map((s) => (
                        <div key={s.label} className="bg-secondary rounded-xl border border-borderColor p-4">
                            <p className="text-xs text-textSecondary">{s.label}</p>
                            {loadingDashboard ? (
                                <div className="h-8 w-12 bg-primary/40 rounded animate-pulse mt-1" />
                            ) : (
                                <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                            )}
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    <Link
                        to="/staff/orders"
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === "orders" ? "bg-textPrimary text-primary shadow" : "bg-secondary border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary"}`}
                    >
                        Đơn hàng
                    </Link>
                    <Link
                        to="/staff/support"
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition relative ${tab === "support" ? "bg-textPrimary text-primary shadow" : "bg-secondary border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary"}`}
                    >
                        Yêu cầu hỗ trợ
                        {openTickets > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-textPrimary text-[10px] flex items-center justify-center">
                                {openTickets}
                            </span>
                        )}
                    </Link>
                    <Link
                        to="/staff/returns"
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition relative ${tab === "returns" ? "bg-textPrimary text-primary shadow" : "bg-secondary border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary"}`}
                    >
                        Trả hàng
                        {pendingReturns > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-textPrimary text-[10px] flex items-center justify-center">
                                {pendingReturns}
                            </span>
                        )}
                    </Link>
                </div>

                {/* Tab: Orders */}
                {tab === "orders" && (
                    <div className="space-y-4">
                        {/* ── BỘ LỌC TÌM KIẾM NHANH & THEO NGÀY THÁNG NĂM ── */}
                        <div className="bg-secondary p-4 rounded-xl border border-borderColor space-y-3.5">
                            {/* Hàng 1: Search bar + Presets ngày + Nút Đặt lại */}
                            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                                {/* Search input */}
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-textMuted" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Tìm mã đơn (#VLR...), tracking, tên món..."
                                        className="w-full pl-9 pr-8 py-2 rounded-lg bg-tertiary border border-borderColor text-xs sm:text-sm text-textPrimary placeholder-textMuted focus:outline-none focus:border-accentGold transition-colors"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery("")}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textMuted hover:text-textPrimary cursor-pointer"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>

                                {/* Date Presets */}
                                <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto pb-1 md:pb-0">
                                    <span className="text-xs font-semibold text-textSecondary flex items-center gap-1 mr-1">
                                        <Calendar size={13} className="text-accentGold" />
                                        <span>Thời gian:</span>
                                    </span>
                                    {[
                                        { id: "all", label: "Tất cả" },
                                        { id: "today", label: "Hôm nay" },
                                        { id: "yesterday", label: "Hôm qua" },
                                        { id: "last7days", label: "7 ngày qua" },
                                        { id: "thismonth", label: "Tháng này" },
                                        { id: "custom", label: "Tùy chọn" },
                                    ].map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => {
                                                setDatePreset(p.id);
                                                if (p.id !== "custom") {
                                                    setStartDate("");
                                                    setEndDate("");
                                                }
                                            }}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                                                datePreset === p.id
                                                    ? "bg-accentGold text-black font-bold shadow-sm"
                                                    : "bg-tertiary text-textSecondary border border-borderColor hover:bg-primary hover:text-textPrimary"
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Reset Filter Button */}
                                {hasActiveFilters && (
                                    <button
                                        onClick={handleResetFilters}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition cursor-pointer self-start md:self-auto"
                                    >
                                        <RotateCcw size={13} />
                                        <span>Đặt lại bộ lọc</span>
                                    </button>
                                )}
                            </div>

                            {/* Hàng 2: Date Picker (nếu chọn 'custom') + Lọc phương thức + Sắp xếp + Thống kê */}
                            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2 border-t border-borderColor/60 text-xs">
                                {datePreset === "custom" ? (
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-textSecondary">Từ ngày:</span>
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="bg-tertiary border border-borderColor rounded-lg px-2.5 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold"
                                        />
                                        <span className="text-textSecondary">Đến ngày:</span>
                                        <input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="bg-tertiary border border-borderColor rounded-lg px-2.5 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold"
                                        />
                                    </div>
                                ) : (
                                    <div className="text-xs text-textSecondary flex items-center gap-2">
                                        {loadingOrders ? (
                                            <span className="inline-flex items-center gap-1.5 text-accentGold font-medium">
                                                <Loader2 size={13} className="animate-spin" />
                                                Đang tải danh sách đơn hàng...
                                            </span>
                                        ) : (
                                            <>
                                                <span>Tìm thấy <strong className="text-textPrimary font-bold">{filteredOrders.length}</strong> đơn hàng</span>
                                                {statusFilter !== "all" && (
                                                    <span className="px-2 py-0.5 rounded bg-tertiary border border-borderColor text-[11px]">
                                                        Trạng thái: {statusInfo(statusFilter).label}
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Lọc thanh toán & Sắp xếp */}
                                <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap">
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-textSecondary">Thanh toán:</span>
                                        <select
                                            value={paymentFilter}
                                            onChange={(e) => setPaymentFilter(e.target.value)}
                                            className="bg-tertiary border border-borderColor rounded-lg px-2.5 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer"
                                        >
                                            <option value="all">Tất cả phương thức</option>
                                            <option value="vnpay">VNPAY</option>
                                            <option value="cod">COD</option>
                                            <option value="momo">MoMo</option>
                                            <option value="sepay">Chuyển khoản SePay</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <ArrowUpDown size={12} className="text-textMuted" />
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="bg-tertiary border border-borderColor rounded-lg px-2.5 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer"
                                        >
                                            <option value="newest">Mới nhất trước</option>
                                            <option value="oldest">Cũ nhất trước</option>
                                            <option value="amount_desc">Tổng tiền cao nhất</option>
                                            <option value="amount_asc">Tổng tiền thấp nhất</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── BẢNG ĐƠN HÀNG VÀ CHI TIẾT ── */}
                        <div className="flex gap-4">
                            <div className="flex-1 bg-secondary rounded-xl border border-borderColor overflow-hidden flex flex-col">
                                {/* Status sub-filters */}
                                <div className="flex gap-2 p-3 border-b border-borderColor overflow-x-auto">
                                    {["all", "pending", "paid", "confirmed", "shipping", "delivered", "cancelled"].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => setStatusFilter(s)}
                                            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${statusFilter === s ? "bg-textPrimary text-primary font-bold shadow-sm" : "bg-tertiary text-textSecondary border border-borderColor hover:bg-primary hover:text-textPrimary"}`}
                                        >
                                            {s === "all" ? "Tất cả" : statusInfo(s).label}
                                        </button>
                                    ))}
                                </div>

                                {/* Table */}
                                <div className="overflow-x-auto flex-1">
                                    <table className="w-full text-sm">
                                        <thead className="bg-tertiary text-xs text-textSecondary uppercase">
                                            <tr>
                                                <th className="px-4 py-3 text-left">Mã đơn</th>
                                                <th className="px-4 py-3 text-left">Ngày tạo</th>
                                                <th className="px-4 py-3 text-left">Tổng tiền</th>
                                                <th className="px-4 py-3 text-left">Trạng thái</th>
                                                <th className="px-4 py-3 text-left">Thanh toán</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-borderColor">
                                            {loadingOrders ? (
                                                <>
                                                    <tr>
                                                        <td colSpan={5} className="px-4 py-4 text-center">
                                                            <div className="inline-flex items-center gap-2 text-xs font-medium text-accentGold">
                                                                <Loader2 size={15} className="animate-spin" />
                                                                <span>Đang tải danh sách đơn hàng từ máy chủ...</span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    {[...Array(5)].map((_, idx) => (
                                                        <tr key={`order-skeleton-${idx}`} className="animate-pulse">
                                                            <td className="px-4 py-3"><div className="h-4 w-28 rounded bg-tertiary" /></td>
                                                            <td className="px-4 py-3"><div className="h-4 w-24 rounded bg-tertiary" /></td>
                                                            <td className="px-4 py-3"><div className="h-4 w-20 rounded bg-tertiary" /></td>
                                                            <td className="px-4 py-3"><div className="h-5 w-24 rounded-md bg-tertiary" /></td>
                                                            <td className="px-4 py-3"><div className="h-4 w-16 rounded bg-tertiary" /></td>
                                                        </tr>
                                                    ))}
                                                </>
                                            ) : paginatedOrders.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="px-4 py-12 text-center text-textMuted">
                                                        <div className="space-y-1">
                                                            <p className="font-semibold text-textSecondary">Không tìm thấy đơn hàng nào</p>
                                                            <p className="text-xs">Thử thay đổi bộ lọc thời gian hoặc từ khóa tìm kiếm</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedOrders.map((o) => (
                                                    <tr
                                                        key={o.orderId}
                                                        onClick={() => openDetail(o.orderId)}
                                                        className={`cursor-pointer hover:bg-tertiary transition ${selectedOrder === o.orderId ? "bg-tertiary border-l-4 border-l-accentGold" : ""}`}
                                                    >
                                                        <td className="px-4 py-3 font-mono font-medium text-textPrimary">{o.orderCode}</td>
                                                        <td className="px-4 py-3 text-textSecondary">{formatDate(o.createdAt)}</td>
                                                        <td className="px-4 py-3 font-medium text-textPrimary">{formatPrice(o.totalAmount)}</td>
                                                        <td className="px-4 py-3">
                                                            <span className={`px-2 py-0.5 rounded-md border text-xs font-medium ${statusInfo(o.orderStatus).color}`}>
                                                                {statusInfo(o.orderStatus).label}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-textSecondary capitalize">{o.paymentMethod}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* ── THANH PHÂN TRANG (PAGINATION) ── */}
                                {totalOrders > 0 && (
                                    <div className="p-3.5 border-t border-borderColor bg-tertiary/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                                        {/* Left: Info & Page size selector */}
                                        <div className="flex items-center gap-3 text-textSecondary flex-wrap">
                                            <span>
                                                Hiển thị <strong className="text-textPrimary font-semibold">{(safeCurrentPage - 1) * pageSize + 1}</strong> - <strong className="text-textPrimary font-semibold">{Math.min(safeCurrentPage * pageSize, totalOrders)}</strong> trên <strong className="text-textPrimary font-semibold">{totalOrders}</strong> đơn
                                            </span>
                                            <span className="text-borderColor">|</span>
                                            <div className="flex items-center gap-1.5">
                                                <span>Hiển thị:</span>
                                                <select
                                                    value={pageSize}
                                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                                    className="bg-secondary border border-borderColor rounded-md px-2 py-1 text-xs text-textPrimary focus:outline-none focus:border-accentGold cursor-pointer"
                                                >
                                                    <option value={10}>10 đơn/trang</option>
                                                    <option value={20}>20 đơn/trang</option>
                                                    <option value={50}>50 đơn/trang</option>
                                                    <option value={100}>100 đơn/trang</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Right: Page navigation buttons */}
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => setCurrentPage(1)}
                                                disabled={safeCurrentPage === 1}
                                                className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                title="Trang đầu"
                                            >
                                                <ChevronsLeft size={14} />
                                            </button>

                                            <button
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                disabled={safeCurrentPage === 1}
                                                className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                title="Trang trước"
                                            >
                                                <ChevronLeft size={14} />
                                            </button>

                                            {/* Page Numbers */}
                                            <div className="flex items-center gap-1 px-1">
                                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                                    .filter((page) => (
                                                        page === 1 ||
                                                        page === totalPages ||
                                                        Math.abs(page - safeCurrentPage) <= 1
                                                    ))
                                                    .reduce((acc, page, idx, arr) => {
                                                        if (idx > 0 && page - arr[idx - 1] > 1) {
                                                            acc.push("ellipsis-" + page);
                                                        }
                                                        acc.push(page);
                                                        return acc;
                                                    }, [])
                                                    .map((item) => {
                                                        if (typeof item === "string") {
                                                            return (
                                                                <span key={item} className="px-1 text-textMuted text-xs">
                                                                    ...
                                                                </span>
                                                            );
                                                        }
                                                        const isCurrent = item === safeCurrentPage;
                                                        return (
                                                            <button
                                                                key={item}
                                                                onClick={() => setCurrentPage(item)}
                                                                className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                                    isCurrent
                                                                        ? "bg-accentGold text-black shadow-sm font-bold"
                                                                        : "bg-secondary border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary"
                                                                }`}
                                                            >
                                                                {item}
                                                            </button>
                                                        );
                                                    })}
                                            </div>

                                            <button
                                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                disabled={safeCurrentPage >= totalPages}
                                                className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                title="Trang sau"
                                            >
                                                <ChevronRight size={14} />
                                            </button>

                                            <button
                                                onClick={() => setCurrentPage(totalPages)}
                                                disabled={safeCurrentPage >= totalPages}
                                                className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                                title="Trang cuối"
                                            >
                                                <ChevronsRight size={14} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                        {selectedOrder && (
                            <div className="w-80 bg-secondary rounded-xl border border-borderColor p-4 flex flex-col gap-4 self-start sticky top-6">
                                {loadingDetail ? (
                                    <p className="text-sm text-textMuted text-center py-8">Đang tải...</p>
                                ) : orderDetail ? (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-textPrimary">#{orderDetail.orderCode}</h3>
                                            <button onClick={() => { setSelectedOrder(null); setOrderDetail(null); }} className="text-textMuted hover:text-textSecondary text-xs">✕ Đóng</button>
                                        </div>
                                        <div className="text-xs space-y-1">
                                            <p className="font-medium text-textSecondary mb-1">Khách hàng</p>
                                            <p className="text-textSecondary">{orderDetail.customerName}</p>
                                            <p className="text-textSecondary">{orderDetail.customerPhone}</p>
                                            <p className="text-textSecondary">{orderDetail.customerAddress}</p>
                                        </div>
                                        <div className="text-xs space-y-2">
                                            <p className="font-medium text-textSecondary">Sản phẩm (đóng gói)</p>
                                            {orderDetail.items?.map((item, i) => (
                                                <div key={i} className="flex gap-2 bg-tertiary border border-borderColor rounded-lg p-2">
                                                    {item.imageUrl && (
                                                        <img
                                                            src={item.imageUrl}
                                                            alt={item.productName}
                                                            className="w-10 h-10 rounded object-cover border border-borderColor flex-shrink-0"
                                                        />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between gap-2">
                                                            <span className="text-textPrimary font-medium line-clamp-2">{item.productName}</span>
                                                            <span className="text-textPrimary font-medium whitespace-nowrap">{formatPrice(item.unitPrice)}</span>
                                                        </div>
                                                        <div className="flex flex-wrap gap-1 mt-1">
                                                            {item.color && (
                                                                <span className="px-1.5 py-0.5 rounded bg-secondary border border-borderColor text-textSecondary text-[10px]">
                                                                    Màu: {item.color}
                                                                </span>
                                                            )}
                                                            {item.size && (
                                                                <span className="px-1.5 py-0.5 rounded bg-secondary border border-borderColor text-textSecondary text-[10px]">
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
                                        <div className="text-xs border-t border-borderColor pt-3 space-y-1">
                                            <div className="flex justify-between text-textSecondary">
                                                <span>Phí ship</span>
                                                <span>{formatPrice(orderDetail.shippingFee)}</span>
                                            </div>
                                            <div className="flex justify-between font-semibold text-textPrimary">
                                                <span>Tổng</span>
                                                <span>{formatPrice(orderDetail.totalAmount)}</span>
                                            </div>
                                        </div>
                                        {orderDetail.trackingCode && (
                                            <div className="text-xs bg-tertiary rounded-lg p-2">
                                                <p className="text-textSecondary">Mã tracking</p>
                                                <p className="font-mono font-medium text-textPrimary">{orderDetail.trackingCode}</p>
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
                                                    <p className="text-xs font-medium text-textSecondary">Cập nhật trạng thái</p>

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
                    </div>
                )}

                {/* Tab: Support — layout 2 cột: list + chat thread */}
                {tab === "support" && (
                    <div className="flex gap-4">
                        {/* List ticket */}
                        <div className="w-80 flex-shrink-0 bg-secondary rounded-xl border border-borderColor overflow-hidden self-start">
                            {loadingTickets && tickets.length === 0 ? (
                                <div className="p-3 space-y-3">
                                    <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-accentGold">
                                        <Loader2 size={14} className="animate-spin" />
                                        <span>Đang tải yêu cầu hỗ trợ...</span>
                                    </div>
                                    {[...Array(4)].map((_, idx) => (
                                        <div key={`ticket-skeleton-${idx}`} className="p-3 rounded-lg border border-borderColor/60 bg-tertiary/40 animate-pulse space-y-2">
                                            <div className="flex justify-between">
                                                <div className="h-4 w-16 rounded-full bg-tertiary" />
                                                <div className="h-3 w-20 rounded bg-tertiary" />
                                            </div>
                                            <div className="h-4 w-3/4 rounded bg-tertiary" />
                                            <div className="h-3 w-1/2 rounded bg-tertiary" />
                                        </div>
                                    ))}
                                </div>
                            ) : tickets.length === 0 ? (
                                <p className="text-center text-textMuted py-12 text-sm px-4">Không có yêu cầu hỗ trợ nào</p>
                            ) : (
                                <div className="divide-y divide-borderColor max-h-[75vh] overflow-y-auto">
                                    {tickets.map((t) => (
                                        <button
                                            key={t.ticketId}
                                            onClick={() => openTicketDetail(t.ticketId)}
                                            className={`w-full text-left p-3 hover:bg-tertiary transition ${selectedTicketId === t.ticketId ? "bg-tertiary" : ""}`}
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${ticketStatusInfo(t.status).color}`}>
                                                        {ticketStatusInfo(t.status).label}
                                                    </span>
                                                    {t.source === "CONTACT_FORM" && (
                                                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/25">
                                                            Liên hệ
                                                        </span>
                                                    )}
                                                    {t.guestTicket && (
                                                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                                                            Khách vãng lai
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[10px] text-textMuted shrink-0">{formatDate(t.lastMessageAt || t.createdAt)}</span>
                                            </div>
                                            <p className="text-sm font-medium text-textPrimary line-clamp-1">{t.title}</p>
                                            <p className="text-[11px] text-textMuted mt-0.5">{t.customerName}</p>
                                            {t.lastMessagePreview && (
                                                <p className="text-[11px] text-textSecondary line-clamp-1 mt-0.5 italic">{t.lastMessagePreview}</p>
                                            )}
                                            <p className="text-[11px] mt-1">
                                                {t.lastStaffName ? (
                                                    <span className="text-amber-400">Đang hỗ trợ: {t.lastStaffName}</span>
                                                ) : (
                                                    <span className="text-gray-600">Chưa có nhân viên phụ trách</span>
                                                )}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Chi tiết + thread */}
                        <div className="flex-1 bg-secondary rounded-xl border border-borderColor flex flex-col h-[75vh]">
                            {!selectedTicketId ? (
                                <div className="flex-1 flex items-center justify-center text-sm text-textMuted">
                                    Chọn một yêu cầu để xem chi tiết
                                </div>
                            ) : loadingTicketDetail ? (
                                <div className="flex-1 flex items-center justify-center text-sm text-textMuted">
                                    Đang tải...
                                </div>
                            ) : ticketDetail ? (
                                <>
                                    <div className="p-4 border-b border-borderColor shrink-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-semibold text-textPrimary">{ticketDetail.title}</h3>
                                                {ticketDetail.source === "CONTACT_FORM" && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/25">
                                                        Từ form Liên hệ
                                                    </span>
                                                )}
                                            </div>
                                            <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${ticketStatusInfo(ticketDetail.status).color}`}>
                                                {ticketStatusInfo(ticketDetail.status).label}
                                            </span>
                                        </div>
                                        {ticketDetail.guestTicket && ticketDetail.customerEmail && (
                                            <p className="text-[11px] text-blue-400 mt-1">
                                                Khách vãng lai — phản hồi của bạn sẽ tự động gửi qua Email tới {ticketDetail.customerEmail}
                                            </p>
                                        )}
                                        <p className="text-xs text-textMuted">
                                            {ticketDetail.customerName} · {ticketDetail.customerEmail}
                                            {ticketDetail.orderCode && <> · #{ticketDetail.orderCode}</>}
                                        </p>
                                        <p className="text-xs mt-1">
                                            {ticketDetail.lastStaffName ? (
                                                <span className="text-amber-400">Nhân viên đang/đã hỗ trợ: {ticketDetail.lastStaffName}</span>
                                            ) : (
                                                <span className="text-textMuted">Chưa có nhân viên phụ trách</span>
                                            )}
                                        </p>
                                        <div className="flex gap-2 mt-3">
                                            {["OPEN", "IN_PROGRESS", "CLOSED"].map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => updateTicketStatus(ticketDetail.ticketId, s)}
                                                    disabled={ticketDetail.status === s}
                                                    className={`px-2 py-1 rounded text-xs font-medium transition disabled:opacity-40 ${ticketDetail.status === s ? "bg-textPrimary text-primary" : "border border-borderColor text-textSecondary hover:bg-tertiary"}`}
                                                >
                                                    {s === "OPEN" ? "Mở" : s === "IN_PROGRESS" ? "Đang xử lý" : "Đóng"}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {ticketDetail.content && (
                                        <div className="px-4 py-3 border-b border-borderColor bg-tertiary shrink-0 max-h-36 overflow-y-auto">
                                            <p className="text-xs font-medium text-textSecondary mb-1">Mô tả chi tiết</p>
                                            <p className="text-sm text-textPrimary whitespace-pre-wrap">{ticketDetail.content}</p>
                                            {ticketDetail.imageUrl && (
                                                <a href={ticketDetail.imageUrl} target="_blank" rel="noreferrer" className="text-xs text-amber-500 hover:underline mt-2 block">
                                                    Xem ảnh đính kèm
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {/* Thread */}
                                    <div
                                        ref={threadContainerRef}
                                        onScroll={handleThreadScroll}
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
                                            <div key={m.messageId || Math.random()} className={`flex ${m.senderType === "STAFF" ? "justify-end" : "justify-start"}`}>
                                                <div className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${m.senderType === "STAFF"
                                                    ? "bg-tertiary border border-[#d4af37]/30 text-textPrimary"
                                                    : "bg-tertiary border border-borderColor text-textPrimary"
                                                    }`}>
                                                    <p className={`text-[10px] font-medium mb-1 ${m.senderType === "STAFF" ? "text-[#d4af37]" : "text-textSecondary"}`}>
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
                                                    <p className="text-[10px] mt-1 text-textMuted">
                                                        {formatDate(m.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Ô trả lời */}
                                    <div className="p-4 border-t border-borderColor shrink-0">
                                        {ticketDetail.status === "CLOSED" ? (
                                            <p className="text-xs text-textMuted text-center">Yêu cầu này đã đóng, không thể trả lời thêm.</p>
                                        ) : (
                                            <div className="space-y-2">
                                                {replyImagePreview && (
                                                    <div className="relative inline-block">
                                                        <img src={replyImagePreview} alt="preview" className="h-16 w-16 rounded-lg object-cover border border-borderColor" />
                                                        <button
                                                            onClick={removeReplyImage}
                                                            className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-textPrimary text-xs flex items-center justify-center"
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
                                                        className="flex items-center justify-center px-3 border border-borderColor rounded-lg text-textSecondary hover:bg-tertiary hover:text-amber-400 hover:border-gray-600 transition self-stretch"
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
                                                                if (!sendingReply && (replyText.trim() || replyImage)) {
                                                                    sendReply();
                                                                }
                                                            }
                                                        }}
                                                        placeholder="Nhập nội dung phản hồi cho khách..."
                                                        className="flex-1 bg-tertiary border border-borderColor rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-gray-500 text-textPrimary placeholder:text-textMuted"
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

                {/* Tab: Returns */}
                {tab === "returns" && (
                    <div className="flex gap-4">
                        <div className="flex-1 bg-secondary rounded-xl border border-borderColor overflow-hidden">
                            <div className="flex gap-2 p-3 border-b border-borderColor overflow-x-auto">
                                {["all", "pending", "approved", "rejected", "returning", "received", "refunded"].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setReturnStatusFilter(s)}
                                        className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${returnStatusFilter === s ? "bg-textPrimary text-primary" : "bg-tertiary text-textSecondary border border-borderColor hover:bg-tertiary"}`}
                                    >
                                        {s === "all" ? "Tất cả" : returnStatusInfo(s).label}
                                    </button>
                                ))}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-tertiary text-xs text-textSecondary uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Mã đơn</th>
                                            <th className="px-4 py-3 text-left">Lý do</th>
                                            <th className="px-4 py-3 text-left">Ngày yêu cầu</th>
                                            <th className="px-4 py-3 text-left">Trạng thái</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-borderColor">
                                        {loadingReturns ? (
                                            <>
                                                <tr>
                                                    <td colSpan={4} className="px-4 py-4 text-center">
                                                        <div className="inline-flex items-center gap-2 text-xs font-medium text-accentGold">
                                                            <Loader2 size={15} className="animate-spin" />
                                                            <span>Đang tải danh sách yêu cầu trả hàng...</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                                {[...Array(4)].map((_, idx) => (
                                                    <tr key={`return-skeleton-${idx}`} className="animate-pulse">
                                                        <td className="px-4 py-3"><div className="h-4 w-28 rounded bg-tertiary" /></td>
                                                        <td className="px-4 py-3"><div className="h-4 w-40 rounded bg-tertiary" /></td>
                                                        <td className="px-4 py-3"><div className="h-4 w-24 rounded bg-tertiary" /></td>
                                                        <td className="px-4 py-3"><div className="h-5 w-20 rounded bg-tertiary" /></td>
                                                    </tr>
                                                ))}
                                            </>
                                        ) : returns.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-4 py-8 text-center text-textMuted">Không có yêu cầu trả hàng</td>
                                            </tr>
                                        ) : null}
                                        {!loadingReturns && paginatedReturns.map((r) => (
                                            <tr
                                                key={r.returnId}
                                                onClick={() => openReturnDetail(r)}
                                                className={`cursor-pointer hover:bg-tertiary transition ${selectedReturnId === r.returnId ? "bg-tertiary border-l-4 border-l-accentGold" : ""}`}
                                            >
                                                <td className="px-4 py-3 font-mono font-medium text-textPrimary">{r.orderCode}</td>
                                                <td className="px-4 py-3 text-textSecondary line-clamp-1">{r.reason}</td>
                                                <td className="px-4 py-3 text-textSecondary">{formatDate(r.createdAt)}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-0.5 rounded-md border text-xs font-medium ${returnStatusInfo(r.returnStatus).color}`}>
                                                        {returnStatusInfo(r.returnStatus).label}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Returns Pagination Bar */}
                            {totalReturns > 0 && (
                                <div className="p-3.5 border-t border-borderColor bg-tertiary/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-3 text-textSecondary flex-wrap">
                                        <span>
                                            Hiển thị <strong className="text-textPrimary font-semibold">{(safeReturnCurrentPage - 1) * returnPageSize + 1}</strong> - <strong className="text-textPrimary font-semibold">{Math.min(safeReturnCurrentPage * returnPageSize, totalReturns)}</strong> trên <strong className="text-textPrimary font-semibold">{totalReturns}</strong> yêu cầu
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setReturnCurrentPage((p) => Math.max(1, p - 1))}
                                            disabled={safeReturnCurrentPage === 1}
                                            className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 transition cursor-pointer"
                                        >
                                            <ChevronLeft size={14} />
                                        </button>
                                        <span className="px-2 font-medium">{safeReturnCurrentPage} / {totalReturnPages}</span>
                                        <button
                                            onClick={() => setReturnCurrentPage((p) => Math.min(totalReturnPages, p + 1))}
                                            disabled={safeReturnCurrentPage >= totalReturnPages}
                                            className="p-1.5 rounded-lg border border-borderColor text-textSecondary hover:bg-tertiary hover:text-textPrimary disabled:opacity-30 transition cursor-pointer"
                                        >
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {returnDetail && (
                            <div className="w-80 bg-secondary rounded-xl border border-borderColor p-4 flex flex-col gap-4 self-start sticky top-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-textPrimary">Yêu cầu #{returnDetail.returnId}</h3>
                                    <button onClick={() => { setSelectedReturnId(null); setReturnDetail(null); }} className="text-textMuted hover:text-textSecondary text-xs">✕ Đóng</button>
                                </div>

                                <div className="text-xs space-y-1">
                                    <p className="text-textSecondary">Đơn hàng: <span className="text-textPrimary font-mono">{returnDetail.orderCode}</span></p>
                                    <p className="text-textSecondary">Lý do: <span className="text-textPrimary">{returnDetail.reason}</span></p>
                                    {returnDetail.description && (
                                        <p className="text-textSecondary">Mô tả: <span className="text-textPrimary">{returnDetail.description}</span></p>
                                    )}
                                </div>

                                <div className="text-xs space-y-2">
                                    <p className="font-medium text-textSecondary">Sản phẩm yêu cầu trả</p>
                                    {returnDetail.items?.map((item, i) => (
                                        <div key={i} className="flex justify-between bg-tertiary border border-borderColor rounded-lg p-2">
                                            <span className="text-textPrimary">OrderItem #{item.orderItemId}</span>
                                            <span className="text-amber-400 font-medium">SL: {item.quantity}</span>
                                        </div>
                                    ))}
                                </div>

                                <span className={`self-start px-2 py-1 rounded-md border text-xs font-medium ${returnStatusInfo(returnDetail.returnStatus).color}`}>
                                    {returnStatusInfo(returnDetail.returnStatus).label}
                                </span>

                                {returnDetail.rejectReason && (
                                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                                        Lý do từ chối: {returnDetail.rejectReason}
                                    </p>
                                )}

                                {returnDetail.refundAmount && (
                                    <div className="text-xs bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2 space-y-0.5">
                                        <p className="text-emerald-400 font-medium">Số tiền hoàn: {formatPrice(returnDetail.refundAmount)}</p>
                                        {returnDetail.refundTransactionCode && (
                                            <p className="text-textSecondary">Mã GD: {returnDetail.refundTransactionCode}</p>
                                        )}
                                    </div>
                                )}

                                {/* ACTION PANEL theo từng trạng thái */}
                                {returnDetail.returnStatus === "pending" && (
                                    <div className="space-y-2">
                                        <button
                                            disabled={processingReturn}
                                            onClick={() => handleApproveReturn(returnDetail.returnId)}
                                            className="w-full px-2 py-2 rounded-lg text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition"
                                        >
                                            ✓ Duyệt yêu cầu
                                        </button>
                                        <button
                                            disabled={processingReturn}
                                            onClick={() => handleRejectReturn(returnDetail.returnId)}
                                            className="w-full px-2 py-2 rounded-lg text-xs font-medium border border-red-700/40 text-red-400 hover:bg-red-500/10 transition"
                                        >
                                            × Từ chối
                                        </button>
                                    </div>
                                )}

                                {returnDetail.returnStatus === "approved" && (
                                    <button
                                        disabled={processingReturn}
                                        onClick={() => handleMarkReturning(returnDetail.returnId)}
                                        className="w-full px-2 py-2 rounded-lg text-[11px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition whitespace-nowrap truncate"
                                    >
                                        📦 Khách đã gửi hàng — Chuyển "Đang hoàn trả"
                                    </button>
                                )}

                                {returnDetail.returnStatus === "returning" && (
                                    <button
                                        disabled={processingReturn}
                                        onClick={() => handleMarkReceived(returnDetail.returnId)}
                                        className="w-full px-2 py-2 rounded-lg text-xs font-medium bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 transition"
                                    >
                                        📥 Xác nhận đã nhận hàng trả về
                                    </button>
                                )}

                                {returnDetail.returnStatus === "received" && (
                                    <p className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-lg p-2 text-center">
                                        Đã nhận hàng — chờ Manager xác nhận hoàn tiền
                                    </p>
                                )}

                                {["refunded", "rejected"].includes(returnDetail.returnStatus) && (
                                    <p className="text-xs text-textMuted text-center py-2">Yêu cầu đã xử lý xong</p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}