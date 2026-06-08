package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class UserVoucherRequest {
    private Integer accountId;
    private Integer voucherId;
}