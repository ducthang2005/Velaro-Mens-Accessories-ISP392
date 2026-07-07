package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import jakarta.validation.constraints.NotNull;

@Data
public class AdjustStockRequest {
    @NotNull
    private Integer quantityChange;
    private String reason;
}
