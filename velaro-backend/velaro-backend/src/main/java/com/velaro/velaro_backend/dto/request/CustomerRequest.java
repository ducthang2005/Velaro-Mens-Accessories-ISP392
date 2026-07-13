package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CustomerRequest {
    private String fullName;
    private String email;
    private String phone;
    private String status;
}
