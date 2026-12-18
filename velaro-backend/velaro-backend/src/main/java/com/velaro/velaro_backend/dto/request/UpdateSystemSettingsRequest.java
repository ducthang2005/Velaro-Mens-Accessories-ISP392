package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class UpdateSystemSettingsRequest {
    private Boolean codEnabled;
    private Boolean vnpayEnabled;
    private Boolean sepayEnabled;
    private Boolean maintenanceEnabled;
    private String maintenanceMessage;
    private Boolean aiChatboxEnabled;
}
