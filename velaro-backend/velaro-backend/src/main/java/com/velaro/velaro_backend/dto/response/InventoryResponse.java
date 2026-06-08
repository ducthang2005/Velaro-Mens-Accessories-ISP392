package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class InventoryResponse {
    private int inventoryId;
    private int variantId;
    private int quantity;
    private Timestamp last_updated;
}
