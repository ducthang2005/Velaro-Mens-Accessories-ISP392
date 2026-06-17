package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderItemDto {
    private int orderItemId;
    private int productId;
    private String productName;
    private String imageUrl;
    private String color;
    private String size;
    private int quantity;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}
