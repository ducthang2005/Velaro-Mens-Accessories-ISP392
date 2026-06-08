package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class UserVoucherResponse {
    private int userVoucherId;
    private int accountId;
    private int voucherId;
    private Timestamp used_at;
    private String status;
}