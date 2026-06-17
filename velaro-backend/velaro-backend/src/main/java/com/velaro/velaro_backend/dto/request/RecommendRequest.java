package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RecommendRequest {
    private Integer categoryId;       // null = khong loc theo category
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private String occasion;          // muc dich su dung, vd: "di lam", "du tiec"
    private String stylePreference;   // vd: "co dien", "hien dai", "the thao"
}