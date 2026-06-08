package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class NotificationRequest {
    private int accountId;
    private String title;
    private String message;
    private String type;
}