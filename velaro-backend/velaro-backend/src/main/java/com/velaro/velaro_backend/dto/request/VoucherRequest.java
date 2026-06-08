package com.velaro.velaro_backend.dto.request;

import java.math.BigDecimal;
import java.sql.Timestamp;
import lombok.Data;

@Data
public class VoucherRequest {
    private String voucher_code;
    private String voucher_name;
    private String discount_type;
    private BigDecimal discount_value;
    private BigDecimal min_order_value;
    private BigDecimal max_discount;
    private Timestamp start_date;
    private Timestamp end_date;
    private Integer usage_limit;
    private String status;
}
