import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import orderService from "../../services/orderService";
import returnService from "../../services/returnService";
import { shipmentService } from "../../services/shipmentService";
import supportService from "../../services/supportService";
import { useStaffShell } from "../../context/StaffShellContext";
import { ROUTES } from "../../constants/routes";
import { computeStaffShiftMetrics } from "../../utils/staffDashboardHelpers";
import StaffOverviewView from "../../components/staff/StaffOverviewView";
import StaffOrdersView from "../../components/staff/StaffOrdersView";
import StaffSupportView from "../../components/staff/StaffSupportView";
import StaffReturnsView from "../../components/staff/StaffReturnsView";

function extractErrorMessage(error, fallback) {
    return (
        error?.response?.data?.message ||
        error?.message ||
        fallback
    );
}

export default function StaffDashboard() {
    const location = useLocation();
    const navigate = useNavigate();
    const { setBadgeCounts } = useStaffShell();

    const activeTab = useMemo(() => {
        const path = location.pathname.toLowerCase();
        if (path.includes("/staff/orders")) return "orders";
        if (path.includes("/staff/support")) return "support";
        if (path.includes("/staff/returns")) return "returns";
        return "dashboard";
    }, [location.pathname]);

    const searchParams = useMemo(
        () => new URLSearchParams(location.search),
        [location.search]
    );
    const urlOrderStatus = searchParams.get("status") || "all";

    const [orders, setOrders] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [returns, setReturns] = useState([]);

    const [loadingDashboard, setLoadingDashboard] = useState(true);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [loadingReturns, setLoadingReturns] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    // Order detail & actions state
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [orderDetail, setOrderDetail] = useState(null);
    const [loadingOrderDetail, setLoadingOrderDetail] = useState(false);
    const [busyOrderIds, setBusyOrderIds] = useState({});

    // Support thread state
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [ticketDetail, setTicketDetail] = useState(null);
    const [loadingTicketDetail, setLoadingTicketDetail] = useState(false);
    const [sendingReply, setSendingReply] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    // Return detail state
    const [selectedReturnId, setSelectedReturnId] = useState(null);
    const [returnDetail, setReturnDetail] = useState(null);
    const [processingReturn, setProcessingReturn] = useState(false);

    const hasHandledQueryRef = useRef({ orderId: null, returnId: null });

    const loadOrders = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setLoadingOrders(true);
        try {
            const data = await orderService.getAllManager();
            const list = Array.isArray(data) ? data : [];
            setOrders(list);
            return list;
        } catch (error) {
            if (error?.response?.status !== 403 && !silent) {
                toast.error(extractErrorMessage(error, "Không tải được danh sách đơn hàng"));
            }
            return [];
        } finally {
            if (!silent) setLoadingOrders(false);
        }
    }, []);

    const loadTickets = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setLoadingTickets(true);
        try {
            const list = await supportService.getAllTickets();
            setTickets((prev) =>
                JSON.stringify(prev) === JSON.stringify(list) ? prev : list
            );
            return list;
        } catch (error) {
            if (error?.response?.status !== 403 && !silent) {
                toast.error(extractErrorMessage(error, "Không tải được yêu cầu hỗ trợ"));
            }
            return [];
        } finally {
            if (!silent) setLoadingTickets(false);
        }
    }, []);

    const loadReturns = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setLoadingReturns(true);
        try {
            const list = await returnService.getStaffReturns("all");
            setReturns(list);
            return list;
        } catch (error) {
            if (error?.response?.status !== 403 && !silent) {
                toast.error(extractErrorMessage(error, "Không tải được danh sách trả hàng"));
            }
            return [];
        } finally {
            if (!silent) setLoadingReturns(false);
        }
    }, []);

    // Initial concurrent data fetch
    useEffect(() => {
        let active = true;
        Promise.allSettled([loadOrders(), loadTickets(), loadReturns()]).finally(() => {
            if (active) {
                setLoadingDashboard(false);
                setLastUpdated(new Date());
            }
        });
        return () => {
            active = false;
        };
    }, [loadOrders, loadTickets, loadReturns]);

    const handleRefreshDashboard = useCallback(() => {
        if (loadingDashboard || isRefreshing) return;
        setIsRefreshing(true);
        Promise.allSettled([
            loadOrders({ silent: orders.length > 0 }),
            loadTickets({ silent: tickets.length > 0 }),
            loadReturns({ silent: returns.length > 0 }),
        ]).finally(() => {
            setIsRefreshing(false);
            setLastUpdated(new Date());
        });
    }, [
        loadingDashboard,
        isRefreshing,
        loadOrders,
        loadTickets,
        loadReturns,
        orders.length,
        tickets.length,
        returns.length,
    ]);

    const shiftMetrics = useMemo(
        () => computeStaffShiftMetrics({ orders, tickets, returns }),
        [orders, tickets, returns]
    );

    // Keep Sidebar & Mobile Bottom Nav badge counts in sync
    useEffect(() => {
        setBadgeCounts({
            ordersTodo: shiftMetrics.ordersTodoCount,
            openTickets: shiftMetrics.openTicketsCount,
            pendingReturns: shiftMetrics.pendingReturnsCount,
        });
    }, [
        shiftMetrics.ordersTodoCount,
        shiftMetrics.openTicketsCount,
        shiftMetrics.pendingReturnsCount,
        setBadgeCounts,
    ]);

    // Sync selected order detail when order list updates
    const syncedOrderDetail = useMemo(() => {
        if (!orderDetail) return null;
        const updated = orders.find((o) => o.orderId === orderDetail.orderId);
        if (!updated) return orderDetail;
        return {
            ...orderDetail,
            orderStatus: updated.orderStatus ?? orderDetail.orderStatus,
            paymentMethod: updated.paymentMethod ?? orderDetail.paymentMethod,
            trackingCode: updated.trackingCode ?? orderDetail.trackingCode,
        };
    }, [orderDetail, orders]);

    const setOrderBusy = useCallback((orderId, busy) => {
        setBusyOrderIds((prev) => {
            if (busy) return { ...prev, [orderId]: true };
            const next = { ...prev };
            delete next[orderId];
            return next;
        });
    }, []);

    const openOrderDetail = useCallback(async (orderId) => {
        setSelectedOrderId(orderId);
        setLoadingOrderDetail(true);
        setOrderDetail(null);
        try {
            const data = await orderService.getById(orderId);
            setOrderDetail(data);
        } catch (error) {
            toast.error(extractErrorMessage(error, "Không tải được chi tiết đơn hàng"));
            setSelectedOrderId(null);
        } finally {
            setLoadingOrderDetail(false);
        }
    }, []);

    const closeOrderDetail = useCallback(() => {
        setSelectedOrderId(null);
        setOrderDetail(null);
    }, []);

    const handleUpdateOrderStatus = useCallback(
        async (orderId, status) => {
            setOrderBusy(orderId, true);
            try {
                await orderService.updateStatus(orderId, status);
                setOrders((prev) =>
                    prev.map((o) =>
                        o.orderId === orderId ? { ...o, orderStatus: status } : o
                    )
                );
                setOrderDetail((prev) =>
                    prev?.orderId === orderId ? { ...prev, orderStatus: status } : prev
                );
                toast.success(
                    status === "confirmed"
                        ? "Đã xác nhận đơn hàng"
                        : status === "cancelled"
                          ? "Đã hủy đơn hàng"
                          : "Đã cập nhật trạng thái đơn hàng"
                );
            } catch (error) {
                toast.error(extractErrorMessage(error, "Cập nhật trạng thái thất bại"));
            } finally {
                setOrderBusy(orderId, false);
            }
        },
        [setOrderBusy]
    );

    const handlePushToGhn = useCallback(
        async (orderId) => {
            setOrderBusy(orderId, true);
            toast.info("Đang đẩy đơn hàng lên GHN...");
            try {
                const data = await shipmentService.pushToGhn(orderId);
                toast.success(
                    data?.trackingCode
                        ? `Tạo đơn GHN thành công! Mã VĐ: ${data.trackingCode}`
                        : "Đã bàn giao đơn hàng cho GHN!"
                );
                await loadOrders({ silent: true });
                if (selectedOrderId === orderId) {
                    await openOrderDetail(orderId);
                }
            } catch (error) {
                toast.error(extractErrorMessage(error, "Lỗi khi giao cho GHN"));
            } finally {
                setOrderBusy(orderId, false);
            }
        },
        [loadOrders, openOrderDetail, selectedOrderId, setOrderBusy]
    );

    const handleMarkDelivered = useCallback(
        async (orderObj) => {
            if (!orderObj?.orderId) return;
            setOrderBusy(orderObj.orderId, true);
            try {
                await shipmentService.mockWebhook(orderObj.trackingCode, "delivered");
                toast.success("Cập nhật trạng thái: Đã giao hàng!");
                await loadOrders({ silent: true });
                await openOrderDetail(orderObj.orderId);
            } catch (error) {
                toast.error(extractErrorMessage(error, "Lỗi khi cập nhật trạng thái giao hàng"));
            } finally {
                setOrderBusy(orderObj.orderId, false);
            }
        },
        [loadOrders, openOrderDetail, setOrderBusy]
    );

    const handleQuickOrderAction = useCallback(
        (order, quickAction) => {
            if (!order || !quickAction) return;
            if (quickAction.type === "confirm") {
                void handleUpdateOrderStatus(order.orderId, quickAction.targetStatus);
            } else if (quickAction.type === "ghn") {
                void handlePushToGhn(order.orderId);
            }
        },
        [handlePushToGhn, handleUpdateOrderStatus]
    );

    // Support handlers
    const openTicketDetail = useCallback(async (ticketId) => {
        setSelectedTicketId(ticketId);
        setLoadingTicketDetail(true);
        setTicketDetail(null);
        try {
            const data = await supportService.getTicketDetail(ticketId);
            setTicketDetail(data);
        } catch (error) {
            toast.error(extractErrorMessage(error, "Không tải được chi tiết yêu cầu hỗ trợ"));
            setSelectedTicketId(null);
        } finally {
            setLoadingTicketDetail(false);
        }
    }, []);

    const refreshTicketDetailSilently = useCallback(async (ticketId) => {
        try {
            const data = await supportService.getTicketDetail(ticketId);
            setTicketDetail((prev) =>
                JSON.stringify(prev) === JSON.stringify(data) ? prev : data
            );
        } catch (error) {
            console.error("Lỗi khi tải lại tin nhắn ngầm:", error);
        }
    }, []);

    const handleUpdateTicketStatus = useCallback(async (ticketId, status) => {
        try {
            await supportService.updateTicketStatus(ticketId, status);
            setTickets((prev) =>
                prev.map((t) => (t.ticketId === ticketId ? { ...t, status } : t))
            );
            setTicketDetail((prev) =>
                prev?.ticketId === ticketId ? { ...prev, status } : prev
            );
            toast.success("Đã cập nhật trạng thái yêu cầu");
        } catch (error) {
            toast.error(extractErrorMessage(error, "Cập nhật trạng thái thất bại"));
        }
    }, []);

    const handleSendReply = useCallback(
        async ({ ticketId, replyText, replyImage }) => {
            setSendingReply(true);
            try {
                let imageUrl = null;
                if (replyImage) {
                    setUploadingImage(true);
                    const uploadData = await supportService.uploadImage(replyImage);
                    imageUrl = uploadData?.imageUrl || null;
                    setUploadingImage(false);
                }

                await supportService.replyTicket(ticketId, {
                    reply: replyText,
                    imageUrl,
                });
                await refreshTicketDetailSilently(ticketId);
                await loadTickets({ silent: true });
                return true;
            } catch (error) {
                toast.error(extractErrorMessage(error, "Gửi phản hồi thất bại"));
                return false;
            } finally {
                setSendingReply(false);
                setUploadingImage(false);
            }
        },
        [loadTickets, refreshTicketDetailSilently]
    );

    // Deep-link support (?ticketId=... or ?ticketTitle=...)
    useEffect(() => {
        if (activeTab !== "support" || tickets.length === 0 || !location.search) return undefined;
        const targetId = searchParams.get("ticketId");
        const targetTitle = searchParams.get("ticketTitle");
        if (!targetId && !targetTitle) return undefined;

        const matched = tickets.find((t) => {
            if (targetId && String(t.ticketId) === String(targetId)) return true;
            if (
                targetTitle &&
                t.title &&
                t.title.trim().toLowerCase() === targetTitle.trim().toLowerCase()
            ) {
                return true;
            }
            return false;
        });

        if (matched && selectedTicketId !== matched.ticketId) {
            const timer = setTimeout(() => {
                void openTicketDetail(matched.ticketId);
            }, 0);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [activeTab, tickets, location.search, searchParams, selectedTicketId, openTicketDetail]);

    // Deep-link order (?orderId=...) & return (?returnId=...)
    useEffect(() => {
        const orderIdParam = searchParams.get("orderId");
        if (
            activeTab === "orders" &&
            orderIdParam &&
            hasHandledQueryRef.current.orderId !== orderIdParam
        ) {
            hasHandledQueryRef.current.orderId = orderIdParam;
            const timer = setTimeout(() => {
                void openOrderDetail(Number(orderIdParam) || orderIdParam);
            }, 0);
            return () => clearTimeout(timer);
        }

        const returnIdParam = searchParams.get("returnId");
        if (
            activeTab === "returns" &&
            returnIdParam &&
            returns.length > 0 &&
            hasHandledQueryRef.current.returnId !== returnIdParam
        ) {
            const matchedReturn = returns.find(
                (r) => String(r.returnId) === String(returnIdParam)
            );
            if (matchedReturn) {
                hasHandledQueryRef.current.returnId = returnIdParam;
                const timer = setTimeout(() => {
                    setSelectedReturnId(matchedReturn.returnId);
                    setReturnDetail(matchedReturn);
                }, 0);
                return () => clearTimeout(timer);
            }
        }
        return undefined;
    }, [activeTab, searchParams, returns, openOrderDetail]);

    // Polling tickets every 5s
    useEffect(() => {
        const interval = setInterval(() => {
            void loadTickets({ silent: true });
            if (selectedTicketId) {
                void refreshTicketDetailSilently(selectedTicketId);
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [loadTickets, refreshTicketDetailSilently, selectedTicketId]);

    // Return handlers
    const openReturnDetail = useCallback((ret) => {
        setSelectedReturnId(ret.returnId);
        setReturnDetail(ret);
    }, []);

    const closeReturnDetail = useCallback(() => {
        setSelectedReturnId(null);
        setReturnDetail(null);
    }, []);

    const handleApproveReturn = useCallback(
        async (id) => {
            setProcessingReturn(true);
            try {
                await returnService.approveReturn(id);
                toast.success("Đã duyệt yêu cầu trả hàng");
                await loadReturns({ silent: true });
                setReturnDetail((prev) =>
                    prev?.returnId === id ? { ...prev, returnStatus: "approved" } : prev
                );
            } catch (error) {
                toast.error(extractErrorMessage(error, "Duyệt yêu cầu thất bại"));
            } finally {
                setProcessingReturn(false);
            }
        },
        [loadReturns]
    );

    const handleRejectReturn = useCallback(
        async (id, rejectReason) => {
            setProcessingReturn(true);
            try {
                await returnService.rejectReturn(id, rejectReason);
                toast.success("Đã từ chối yêu cầu trả hàng");
                await loadReturns({ silent: true });
                setReturnDetail((prev) =>
                    prev?.returnId === id
                        ? { ...prev, returnStatus: "rejected", rejectReason }
                        : prev
                );
                return true;
            } catch (error) {
                toast.error(extractErrorMessage(error, "Từ chối yêu cầu thất bại"));
                return false;
            } finally {
                setProcessingReturn(false);
            }
        },
        [loadReturns]
    );

    const handleMarkReturning = useCallback(
        async (id) => {
            setProcessingReturn(true);
            try {
                await returnService.markReturning(id);
                toast.success("Đã chuyển sang trạng thái Đang hoàn trả");
                await loadReturns({ silent: true });
                setReturnDetail((prev) =>
                    prev?.returnId === id ? { ...prev, returnStatus: "returning" } : prev
                );
            } catch (error) {
                toast.error(extractErrorMessage(error, "Cập nhật thất bại"));
            } finally {
                setProcessingReturn(false);
            }
        },
        [loadReturns]
    );

    const handleMarkReceived = useCallback(
        async (id) => {
            setProcessingReturn(true);
            try {
                await returnService.markReceived(id);
                toast.success("Đã xác nhận nhận hàng trả về kho");
                await loadReturns({ silent: true });
                setReturnDetail((prev) =>
                    prev?.returnId === id ? { ...prev, returnStatus: "received" } : prev
                );
            } catch (error) {
                toast.error(extractErrorMessage(error, "Cập nhật thất bại"));
            } finally {
                setProcessingReturn(false);
            }
        },
        [loadReturns]
    );

    return (
        <>
            {activeTab === "dashboard" && (
                <StaffOverviewView
                    metrics={shiftMetrics}
                    loading={loadingDashboard}
                    isRefreshing={isRefreshing}
                    lastUpdated={lastUpdated}
                    onRefresh={handleRefreshDashboard}
                    onQuickOrderAction={handleQuickOrderAction}
                    onOpenOrderDetail={(orderId) =>
                        navigate(`${ROUTES.STAFF_ORDERS}?orderId=${orderId}`)
                    }
                    busyOrderIds={busyOrderIds}
                />
            )}

            {activeTab === "orders" && (
                <StaffOrdersView
                    orders={orders}
                    loading={loadingOrders}
                    isRefreshing={isRefreshing}
                    onRefresh={handleRefreshDashboard}
                    initialStatusFilter={urlOrderStatus}
                    selectedOrderId={selectedOrderId}
                    orderDetail={syncedOrderDetail}
                    loadingDetail={loadingOrderDetail}
                    onOpenOrderDetail={openOrderDetail}
                    onCloseOrderDetail={closeOrderDetail}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    onPushToGhn={handlePushToGhn}
                    onMarkDelivered={handleMarkDelivered}
                    busyOrderIds={busyOrderIds}
                />
            )}

            {activeTab === "support" && (
                <StaffSupportView
                    tickets={tickets}
                    loadingTickets={loadingTickets}
                    isRefreshing={isRefreshing}
                    onRefresh={handleRefreshDashboard}
                    selectedTicketId={selectedTicketId}
                    ticketDetail={ticketDetail}
                    loadingTicketDetail={loadingTicketDetail}
                    onSelectTicket={openTicketDetail}
                    onClearSelectedTicket={() => {
                        setSelectedTicketId(null);
                        setTicketDetail(null);
                    }}
                    onUpdateTicketStatus={handleUpdateTicketStatus}
                    onSendReply={handleSendReply}
                    sendingReply={sendingReply}
                    uploadingImage={uploadingImage}
                />
            )}

            {activeTab === "returns" && (
                <StaffReturnsView
                    returns={returns}
                    loading={loadingReturns}
                    isRefreshing={isRefreshing}
                    onRefresh={handleRefreshDashboard}
                    selectedReturnId={selectedReturnId}
                    returnDetail={returnDetail}
                    onOpenReturnDetail={openReturnDetail}
                    onCloseReturnDetail={closeReturnDetail}
                    onApproveReturn={handleApproveReturn}
                    onRejectReturn={handleRejectReturn}
                    onMarkReturning={handleMarkReturning}
                    onMarkReceived={handleMarkReceived}
                    processingReturn={processingReturn}
                />
            )}
        </>
    );
}
