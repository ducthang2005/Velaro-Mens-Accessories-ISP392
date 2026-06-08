package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class OrderRequest {
    private int accountId;
    private Integer voucherId;
    private BigDecimal shipping_fee;
}