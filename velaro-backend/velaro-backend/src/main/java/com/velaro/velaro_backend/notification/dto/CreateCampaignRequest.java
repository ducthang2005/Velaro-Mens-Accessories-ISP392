package com.velaro.velaro_backend.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateCampaignRequest {
    @NotBlank(message = "Tiêu đề chiến dịch không được để trống")
    @Size(max = 255, message = "Tiêu đề tối đa 255 ký tự")
    private String title;

    @NotBlank(message = "Nội dung chiến dịch không được để trống")
    private String message;

    @Size(max = 500, message = "Đường dẫn tối đa 500 ký tự")
    private String actionUrl;

    private String targetRole = "CUSTOMER";

    private Boolean sendInApp = true;

    private Boolean sendEmail = false;

    private LocalDateTime scheduledAt;
}
