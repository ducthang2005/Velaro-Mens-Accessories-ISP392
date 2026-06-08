package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CartRequest {
    private int accountId;
    private int productId;
    private int quantity;
}