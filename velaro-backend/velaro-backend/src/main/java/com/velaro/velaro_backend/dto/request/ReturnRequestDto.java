package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class ReturnRequestDto {
    private int orderId;
    private String reason;
    private String description;
    private List<ReturnItemDto> items;

    @Data
    public static class ReturnItemDto {
        private int orderItemId;
        private int quantity;
        private String imageUrls; // comma-separated URLs đã upload lên R2
    }
}