package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PublicSettingsResponse {
    private boolean codEnabled;
    private boolean vnpayEnabled;
    private boolean sepayEnabled;
    private boolean maintenanceEnabled;
    private String maintenanceMessage;
    private boolean aiChatboxEnabled;
}
