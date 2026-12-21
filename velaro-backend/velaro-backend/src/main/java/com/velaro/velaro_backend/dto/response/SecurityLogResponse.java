package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SecurityLogResponse {
    private Integer logId;
    private String email;
    private String action;
    private String details;
    private String ipAddress;
    private LocalDateTime timestamp;
}
