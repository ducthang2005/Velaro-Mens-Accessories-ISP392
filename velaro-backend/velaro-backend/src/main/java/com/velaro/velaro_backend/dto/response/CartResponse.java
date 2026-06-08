package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class CartResponse {
    private int cartId;
    private int accountId;
    private int productId;
    private int quantity;
    private Timestamp createdAt;
}