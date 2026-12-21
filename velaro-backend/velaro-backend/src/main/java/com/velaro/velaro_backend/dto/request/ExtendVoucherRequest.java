package com.velaro.velaro_backend.dto.request;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ExtendVoucherRequest {
    private LocalDateTime newEndDate;
    private Integer extendDays;
}
