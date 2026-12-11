package com.velaro.velaro_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderStatusHistoryDto {
    private Integer historyId;
    private String fromStatus;
    private String toStatus;
    private String changedBy;
    private String note;
    private LocalDateTime createdAt;
}
