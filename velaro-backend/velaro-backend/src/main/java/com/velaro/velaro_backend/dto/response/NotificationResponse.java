package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class NotificationResponse {
    private int notificationId;
    private int accountId;
    private String title;
    private String message;
    private String type;
    private boolean is_read;
    private Timestamp created_at;
}