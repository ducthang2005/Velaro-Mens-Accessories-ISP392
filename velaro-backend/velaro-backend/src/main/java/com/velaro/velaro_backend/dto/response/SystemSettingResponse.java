package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SystemSettingResponse {
    private boolean codEnabled;
    private boolean vnpayEnabled;
    private boolean sepayEnabled;
    private boolean maintenanceEnabled;
    private String maintenanceMessage;
    private boolean aiChatboxEnabled;
    private String updatedBy;
    private LocalDateTime updatedAt;
}
