package com.velaro.velaro_backend.dto.request;

import java.math.BigDecimal;
import java.sql.Timestamp;
import lombok.Data;

@Data
public class VoucherRequest {
    private String voucherCode;
    private String voucherName;
    private String discountType;
    private BigDecimal discountValue;
    private BigDecimal minOrderValue;
    private BigDecimal maxDiscount;
    private Timestamp startDate;
    private Timestamp endDate;
    private Integer usageLimit;
    private String status;
}
