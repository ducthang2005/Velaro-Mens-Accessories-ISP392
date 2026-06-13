package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BackupFileResponse {
    private String fileName;
    private long size;
    private LocalDateTime createdAt;
}
