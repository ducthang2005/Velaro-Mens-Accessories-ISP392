package com.velaro.velaro_backend.dto.request;

import lombok.Data;

@Data
public class CreateInternalAccountRequest {
    private String fullName;
    private String email;
    private String password;
    private String role; // "staff" or "manager"
}
