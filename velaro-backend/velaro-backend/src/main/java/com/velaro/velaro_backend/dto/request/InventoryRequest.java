package com.velaro.velaro_backend.dto.request;

import lombok.Data;


@Data
public class InventoryRequest {
    private int variantId;
    private int quantity;
}