package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ReturnResponse {
    private int returnId;
    private int orderId;
    private String orderCode;
    private String reason;
    private String description;
    private String returnStatus;
    private BigDecimal refundAmount;
    private String refundTransactionCode;
    private String rejectReason;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;
    private List<ReturnItemResponse> items;

    @Data
    public static class ReturnItemResponse {
        private int orderItemId;
        private String productName; // lấy từ variant nếu cần hiển thị
        private int quantity;
        private String imageUrls;
    }
}