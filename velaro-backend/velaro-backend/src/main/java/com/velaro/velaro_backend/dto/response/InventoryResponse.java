package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InventoryResponse {
    private int inventoryId;
    private int variantId;
    private String variantSku;
    private String variantSize;
    private String variantColor;
    private int productId;
    private String productName;
    private int quantity;
    private LocalDateTime lastUpdated;
}
