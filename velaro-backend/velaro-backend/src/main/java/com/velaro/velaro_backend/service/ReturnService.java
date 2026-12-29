package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.ReturnRequestDto;
import com.velaro.velaro_backend.dto.response.ReturnResponse;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReturnService {

    private final ReturnRequestRepository returnRequestRepository;
    private final ReturnItemRepository returnItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final AccountRepository accountRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final ComboRepository comboRepository;
    private final NotificationDispatchService notificationDispatchService;
    private final OrderStatusHistoryService orderStatusHistoryService;

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    private static final List<String> ACTIVE_STATUSES = List.of("pending", "approved", "returning", "received");
    private static final int RETURN_WINDOW_DAYS = 5;

    @Transactional
    public ReturnResponse createReturnRequest(String email, ReturnRequestDto dto) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Order order = orderRepository.findById(dto.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getAccount().getAccountId() != account.getAccountId()) {
            throw new RuntimeException("Bạn không có quyền trả hàng cho đơn này");
        }

        if (!"delivered".equalsIgnoreCase(order.getOrderStatus())) {
            throw new RuntimeException("Chỉ có thể trả hàng khi đơn đã giao thành công");
        }

        Shipment shipment = shipmentRepository.findByOrderOrderId(order.getOrderId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin giao hàng cho đơn này"));

        if (shipment.getDeliveredAt() != null &&
                shipment.getDeliveredAt().isBefore(LocalDateTime.now().minusDays(RETURN_WINDOW_DAYS))) {
            throw new RuntimeException("Đơn hàng đã nhận quá " + RETURN_WINDOW_DAYS + " ngày, không thể yêu cầu trả hàng");
        }

        if (returnRequestRepository.existsByOrderOrderIdAndReturnStatusIn(dto.getOrderId(), ACTIVE_STATUSES)) {
            throw new RuntimeException("Đơn hàng này đã có yêu cầu trả hàng đang xử lý");
        }

        ReturnRequest returnRequest = new ReturnRequest();
        returnRequest.setOrder(order);
        returnRequest.setAccount(account);
        returnRequest.setReason(dto.getReason());
        returnRequest.setDescription(dto.getDescription());
        returnRequest.setReturnStatus("pending");
        returnRequest = returnRequestRepository.save(returnRequest);

        ReturnRequest finalReturnRequest = returnRequest;
        List<ReturnItem> items = dto.getItems().stream().map(itemDto -> {
            OrderItem orderItem = orderItemRepository.findById(itemDto.getOrderItemId())
                    .orElseThrow(() -> new RuntimeException("OrderItem not found"));

            if (itemDto.getQuantity() > orderItem.getQuantity()) {
                throw new RuntimeException("Số lượng trả vượt quá số lượng đã mua");
            }

            ReturnItem item = new ReturnItem();
            item.setReturnRequest(finalReturnRequest);
            item.setOrderItem(orderItem);
            item.setQuantity(itemDto.getQuantity());
            item.setImageUrls(itemDto.getImageUrls());
            return item;
        }).collect(Collectors.toList());

        returnItemRepository.saveAll(items);

        return toResponse(returnRequest, items);
    }

    @Transactional(readOnly = true)
    public List<ReturnResponse> getMyReturns(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        return toResponses(returnRequestRepository.findByAccountIdWithDetailsOrderByCreatedAtDesc(account.getAccountId()));
    }

    @Transactional(readOnly = true)
    public List<ReturnResponse> getAllReturns(String status) {
        List<ReturnRequest> list = (status == null || status.isBlank())
                ? returnRequestRepository.findAllWithDetailsOrderByCreatedAtDesc()
                : returnRequestRepository.findByReturnStatusWithDetailsOrderByCreatedAtDesc(status);
        return toResponses(list);
    }

    private List<ReturnResponse> toResponses(List<ReturnRequest> requests) {
        if (requests.isEmpty()) {
            return List.of();
        }
        Collection<Integer> returnIds = requests.stream()
                .map(ReturnRequest::getReturnId)
                .toList();
        Map<Integer, List<ReturnItem>> itemsByReturnId = returnItemRepository
                .findByReturnRequestIdsWithDetails(returnIds)
                .stream()
                .collect(Collectors.groupingBy(item -> item.getReturnRequest().getReturnId()));

        return requests.stream()
                .map(r -> toResponse(r, itemsByReturnId.getOrDefault(r.getReturnId(), List.of())))
                .collect(Collectors.toList());
    }

    @Transactional
    public void approveReturn(String staffEmail, int returnId) {
        ReturnRequest rr = getReturnOrThrow(returnId);
        requirePending(rr);
        Account staff = accountRepository.findByEmail(staffEmail)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        rr.setReturnStatus("approved");
        rr.setReviewedByAccount(staff);
        rr.setReviewedAt(LocalDateTime.now());
        returnRequestRepository.save(rr);
    }

    @Transactional
    public void rejectReturn(String staffEmail, int returnId, String rejectReason) {
        ReturnRequest rr = getReturnOrThrow(returnId);
        requirePending(rr);
        Account staff = accountRepository.findByEmail(staffEmail)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        rr.setReturnStatus("rejected");
        rr.setReviewedByAccount(staff);
        rr.setReviewedAt(LocalDateTime.now());
        rr.setRejectReason(rejectReason);
        returnRequestRepository.save(rr);
    }

    @Transactional
    public void markReturning(int returnId) {
        ReturnRequest rr = getReturnOrThrow(returnId);
        if (!"approved".equals(rr.getReturnStatus())) {
            throw new RuntimeException("Yêu cầu chưa được duyệt");
        }
        rr.setReturnStatus("returning");
        returnRequestRepository.save(rr);

        Order order = rr.getOrder();
        String previousStatus = order.getOrderStatus();
        order.setOrderStatus("returning");
        orderRepository.save(order);
        orderStatusHistoryService.record(order, previousStatus, "returning", "STAFF",
                "Đơn hàng đang được hoàn trả về cửa hàng");
    }

    @Transactional
    public void markReceived(int returnId) {
        ReturnRequest rr = getReturnOrThrow(returnId);
        if (!"returning".equals(rr.getReturnStatus())) {
            throw new RuntimeException("Trạng thái không hợp lệ để xác nhận đã nhận hàng");
        }
        rr.setReturnStatus("received");
        returnRequestRepository.save(rr);
    }

    // Staff/Manager xác nhận đã hoàn tiền thủ công (chuyển khoản qua SePay/ngân hàng)
    // Áp dụng cho MỌI phương thức thanh toán, kể cả COD (không có bản ghi Payment)
    // Chỉ khi hoàn trả THÀNH CÔNG (refunded) khách mới được xem như đã nhận tiền
    @Transactional
    public void confirmManualRefund(String staffEmail, int returnId, String refundTransactionCode) {
        ReturnRequest rr = getReturnOrThrow(returnId);
        if (!"received".equals(rr.getReturnStatus())) {
            throw new RuntimeException("Chỉ hoàn tiền sau khi đã nhận hàng trả về");
        }

        Account staff = accountRepository.findByEmail(staffEmail)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        BigDecimal refundAmount = rr.getRefundAmount();

        if (refundAmount == null) {
            // Ưu tiên lấy số tiền từ Payment thực tế nếu có (MoMo/SePay)
            refundAmount = paymentRepository.findFirstByOrderOrderIdAndPaymentStatus(
                            rr.getOrder().getOrderId(), "completed")
                    .map(Payment::getAmount)
                    .orElse(null);
        }

        if (refundAmount == null) {
            // Fallback cho COD hoặc đơn không có bản ghi Payment: tự tính tổng tiền đơn hàng
            refundAmount = calculateOrderTotal(rr.getOrder());
        }

        rr.setReturnStatus("refunded");
        rr.setRefundAmount(refundAmount);
        rr.setRefundTransactionCode(refundTransactionCode);
        rr.setReviewedByAccount(staff);
        returnRequestRepository.save(rr);

        // Chỉ khi bước này chạy xong (hoàn trả thành công) mới đồng bộ Order
        Order order = rr.getOrder();
        String previousStatus = order.getOrderStatus();
        order.setOrderStatus("returned");
        orderRepository.save(order);
        orderStatusHistoryService.record(order, previousStatus, "returned", "STAFF",
                "Hoàn tiền thành công cho yêu cầu trả hàng (#" + rr.getReturnId() + ")");

        // Đưa thông báo & email hoàn tiền vào Outbox trong cùng transaction
        String customerEmail = order.getAccount().getEmail();
        String customerName = order.getAccount().getFullName() != null ? order.getAccount().getFullName() : "Quý khách";
        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(order.getAccount().getAccountId())
                .recipientEmail(customerEmail)
                .recipientName(customerName)
                .title("Hoàn tiền thành công")
                .message("Yêu cầu trả hàng cho đơn " + order.getOrderCode() + " đã được hoàn tiền thành công.")
                .type(NotificationType.RETURN_REFUNDED)
                .category(NotificationCategory.RETURN.name())
                .actionUrl("/customer/orders/" + order.getOrderCode())
                .referenceType("RETURN")
                .referenceId(String.valueOf(rr.getReturnId()))
                .dedupKey("REFUND_SUCCESS:" + rr.getReturnId())
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(true)
                .emailSubject("[Velaro] Hoàn tiền thành công cho đơn hàng #" + order.getOrderCode())
                .emailTemplateCode("REFUND_SUCCESS")
                .emailTemplateParams(Map.of(
                        "customerName", customerName,
                        "orderCode", order.getOrderCode(),
                        "refundAmount", refundAmount,
                        "frontendUrl", frontendUrl))
                .build());
    }

    // Tự tính tổng tiền đơn hàng = tổng (giá variant x số lượng) từng OrderItem + phí ship
    // Không trừ voucher — Manager có thể tự điều chỉnh refundAmount nếu cần
    private BigDecimal calculateOrderTotal(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderOrderId(order.getOrderId());

        BigDecimal itemsTotal = items.stream()
                .map(item -> {
                    BigDecimal price = BigDecimal.ZERO;
                    if (item.getComboId() != null) {
                        Combo c = comboRepository.findById(item.getComboId()).orElse(null);
                        if (c != null) price = BigDecimal.valueOf(c.getPrice());
                    } else if (item.getVariant() != null) {
                        price = item.getVariant().getPrice();
                    }
                    return price.multiply(BigDecimal.valueOf(item.getQuantity()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal shippingFee = order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO;

        return itemsTotal.add(shippingFee);
    }

    private ReturnRequest getReturnOrThrow(int returnId) {
        return returnRequestRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));
    }

    private void requirePending(ReturnRequest rr) {
        if (!"pending".equals(rr.getReturnStatus())) {
            throw new RuntimeException("Yêu cầu này đã được xử lý");
        }
    }

    private ReturnResponse toResponse(ReturnRequest r, List<ReturnItem> items) {
        ReturnResponse dto = new ReturnResponse();
        dto.setReturnId(r.getReturnId());
        dto.setOrderId(r.getOrder().getOrderId());
        dto.setOrderCode(r.getOrder().getOrderCode());
        dto.setReason(r.getReason());
        dto.setDescription(r.getDescription());
        dto.setReturnStatus(r.getReturnStatus());
        dto.setRefundAmount(r.getRefundAmount());
        dto.setRefundTransactionCode(r.getRefundTransactionCode());
        dto.setRejectReason(r.getRejectReason());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setReviewedAt(r.getReviewedAt());
        dto.setItems(items.stream().map(i -> {
            ReturnResponse.ReturnItemResponse ir = new ReturnResponse.ReturnItemResponse();
            ir.setOrderItemId(i.getOrderItem().getOrderItemId());
            ir.setQuantity(i.getQuantity());
            ir.setImageUrls(i.getImageUrls());
            return ir;
        }).collect(Collectors.toList()));
        return dto;
    }
}