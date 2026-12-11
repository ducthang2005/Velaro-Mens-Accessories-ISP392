package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.OrderStatusHistoryDto;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.OrderStatusHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderStatusHistoryService {

    private final OrderStatusHistoryRepository orderStatusHistoryRepository;

    @Transactional
    public void record(Order order, String fromStatus, String toStatus, String changedBy, String note) {
        if (order == null || toStatus == null || toStatus.isBlank()) {
            return;
        }
        String normalizedTo = toStatus.trim().toLowerCase(Locale.ROOT);
        String normalizedFrom = (fromStatus == null || fromStatus.isBlank())
                ? null
                : fromStatus.trim().toLowerCase(Locale.ROOT);

        String trimmedNote = note;
        if (trimmedNote != null && trimmedNote.length() > 500) {
            trimmedNote = trimmedNote.substring(0, 500);
        }

        OrderStatusHistory entry = new OrderStatusHistory();
        entry.setOrder(order);
        entry.setFromStatus(normalizedFrom);
        entry.setToStatus(normalizedTo);
        entry.setChangedBy((changedBy == null || changedBy.isBlank()) ? "SYSTEM" : changedBy.trim());
        entry.setNote(trimmedNote);
        entry.setCreatedAt(LocalDateTime.now());
        orderStatusHistoryRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<OrderStatusHistoryDto> getTimelineForOrder(
            Order order,
            List<Payment> payments,
            Shipment shipment,
            List<ReturnRequest> returnRequests) {
        if (order == null) {
            return List.of();
        }

        List<OrderStatusHistory> rows =
                orderStatusHistoryRepository.findByOrderOrderIdOrderByCreatedAtAscHistoryIdAsc(order.getOrderId());

        if (!rows.isEmpty()) {
            List<OrderStatusHistoryDto> recorded = new ArrayList<>();
            boolean hasCreationMilestone = rows.stream()
                    .anyMatch(r -> r.getFromStatus() == null && "pending".equalsIgnoreCase(r.getToStatus()));

            if (!hasCreationMilestone) {
                LocalDateTime earliest = rows.get(0).getCreatedAt();
                for (OrderStatusHistoryDto fallbackItem : buildLegacyPrefix(order, payments, rows)) {
                    if (fallbackItem.getCreatedAt() == null || earliest == null
                            || !fallbackItem.getCreatedAt().isAfter(earliest)) {
                        recorded.add(fallbackItem);
                    }
                }
            }

            for (OrderStatusHistory row : rows) {
                recorded.add(toDto(row));
            }
            return recorded;
        }

        return buildFullLegacyFallback(order, payments, shipment, returnRequests);
    }

    private List<OrderStatusHistoryDto> buildLegacyPrefix(
            Order order,
            List<Payment> payments,
            List<OrderStatusHistory> existingRows) {
        List<OrderStatusHistoryDto> prefix = new ArrayList<>();
        Set<String> existingTargets = new HashSet<>();
        for (OrderStatusHistory row : existingRows) {
            if (row.getToStatus() != null) {
                existingTargets.add(row.getToStatus().toLowerCase(Locale.ROOT));
            }
        }

        if (order.getCreatedAt() != null && !existingTargets.contains("pending")) {
            prefix.add(OrderStatusHistoryDto.builder()
                    .fromStatus(null)
                    .toStatus("pending")
                    .changedBy("CUSTOMER")
                    .note("Đơn hàng đã được đặt")
                    .createdAt(order.getCreatedAt())
                    .build());
        }

        Payment completedPayment = findCompletedPayment(payments);
        if (completedPayment != null && completedPayment.getPaidAt() != null && !existingTargets.contains("paid")) {
            String methodName = completedPayment.getPaymentMethod() != null
                    ? completedPayment.getPaymentMethod().getMethodName()
                    : "trực tuyến";
            prefix.add(OrderStatusHistoryDto.builder()
                    .fromStatus("pending")
                    .toStatus("paid")
                    .changedBy("PAYMENT_GATEWAY")
                    .note("Thanh toán thành công qua " + methodName)
                    .createdAt(completedPayment.getPaidAt())
                    .build());
        }

        return prefix;
    }

    private List<OrderStatusHistoryDto> buildFullLegacyFallback(
            Order order,
            List<Payment> payments,
            Shipment shipment,
            List<ReturnRequest> returnRequests) {
        List<OrderStatusHistoryDto> items = new ArrayList<>();
        Set<String> seenStatuses = new HashSet<>();

        LocalDateTime createdAt = order.getCreatedAt();
        items.add(OrderStatusHistoryDto.builder()
                .fromStatus(null)
                .toStatus("pending")
                .changedBy("CUSTOMER")
                .note("Đơn hàng đã được đặt")
                .createdAt(createdAt)
                .build());
        seenStatuses.add("pending");

        Payment completedPayment = findCompletedPayment(payments);
        if (completedPayment != null && completedPayment.getPaidAt() != null) {
            String methodName = completedPayment.getPaymentMethod() != null
                    ? completedPayment.getPaymentMethod().getMethodName()
                    : "trực tuyến";
            items.add(OrderStatusHistoryDto.builder()
                    .fromStatus("pending")
                    .toStatus("paid")
                    .changedBy("PAYMENT_GATEWAY")
                    .note("Thanh toán thành công qua " + methodName)
                    .createdAt(completedPayment.getPaidAt())
                    .build());
            seenStatuses.add("paid");
        }

        String currentStatus = order.getOrderStatus() != null
                ? order.getOrderStatus().trim().toLowerCase(Locale.ROOT)
                : "pending";

        if (shipment != null && shipment.getShippedAt() != null) {
            items.add(OrderStatusHistoryDto.builder()
                    .fromStatus(seenStatuses.contains("paid") ? "paid" : "pending")
                    .toStatus("shipping")
                    .changedBy("STAFF")
                    .note(shipment.getTrackingCode() != null
                            ? "Đã bàn giao cho đơn vị vận chuyển (" + shipment.getTrackingCode() + ")"
                            : "Đã bàn giao cho đơn vị vận chuyển")
                    .createdAt(shipment.getShippedAt())
                    .build());
            seenStatuses.add("shipping");
        }

        if (shipment != null && shipment.getDeliveredAt() != null) {
            items.add(OrderStatusHistoryDto.builder()
                    .fromStatus("shipping")
                    .toStatus("delivered")
                    .changedBy("CARRIER")
                    .note("Đơn hàng đã được giao thành công")
                    .createdAt(shipment.getDeliveredAt())
                    .build());
            seenStatuses.add("delivered");
        }

        if (returnRequests != null && !returnRequests.isEmpty()
                && ("returning".equals(currentStatus) || "returned".equals(currentStatus))) {
            ReturnRequest latestReturn = returnRequests.get(returnRequests.size() - 1);
            if ("returning".equals(currentStatus) || "returned".equals(currentStatus)) {
                items.add(OrderStatusHistoryDto.builder()
                        .fromStatus("delivered")
                        .toStatus("returning")
                        .changedBy("STAFF")
                        .note("Đang tiến hành hoàn trả hàng")
                        .createdAt(latestReturn.getReviewedAt() != null ? latestReturn.getReviewedAt() : latestReturn.getCreatedAt())
                        .build());
                seenStatuses.add("returning");
            }
            if ("returned".equals(currentStatus)) {
                items.add(OrderStatusHistoryDto.builder()
                        .fromStatus("returning")
                        .toStatus("returned")
                        .changedBy("STAFF")
                        .note("Hoàn trả / hoàn tiền thành công")
                        .createdAt(latestReturn.getUpdatedAt() != null ? latestReturn.getUpdatedAt() : order.getUpdatedAt())
                        .build());
                seenStatuses.add("returned");
            }
        }

        if (!seenStatuses.contains(currentStatus)) {
            LocalDateTime fallbackTs = order.getUpdatedAt() != null ? order.getUpdatedAt() : createdAt;
            items.add(OrderStatusHistoryDto.builder()
                    .fromStatus(items.isEmpty() ? null : items.get(items.size() - 1).getToStatus())
                    .toStatus(currentStatus)
                    .changedBy("SYSTEM")
                    .note(defaultNoteForStatus(currentStatus))
                    .createdAt(fallbackTs)
                    .build());
        }

        items.sort(Comparator.comparing(
                OrderStatusHistoryDto::getCreatedAt,
                Comparator.nullsLast(Comparator.naturalOrder())));
        return items;
    }

    private Payment findCompletedPayment(List<Payment> payments) {
        if (payments == null || payments.isEmpty()) {
            return null;
        }
        return payments.stream()
                .filter(p -> "completed".equalsIgnoreCase(p.getPaymentStatus()))
                .findFirst()
                .orElse(null);
    }

    private String defaultNoteForStatus(String status) {
        return switch (status) {
            case "paid" -> "Đơn hàng đã được thanh toán";
            case "confirmed" -> "Cửa hàng đã xác nhận đơn hàng";
            case "processing" -> "Đơn hàng đang được chuẩn bị";
            case "shipping" -> "Đơn hàng đang được giao tới bạn";
            case "delivered" -> "Đơn hàng đã được giao thành công";
            case "completed" -> "Đơn hàng đã hoàn thành";
            case "cancelled" -> "Đơn hàng đã bị hủy";
            case "failed" -> "Thanh toán đơn hàng thất bại";
            case "returning" -> "Đơn hàng đang hoàn trả";
            case "returned" -> "Đơn hàng đã hoàn trả thành công";
            default -> "Cập nhật trạng thái đơn hàng";
        };
    }

    private OrderStatusHistoryDto toDto(OrderStatusHistory entity) {
        return OrderStatusHistoryDto.builder()
                .historyId(entity.getHistoryId())
                .fromStatus(entity.getFromStatus())
                .toStatus(entity.getToStatus())
                .changedBy(entity.getChangedBy())
                .note(entity.getNote())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
