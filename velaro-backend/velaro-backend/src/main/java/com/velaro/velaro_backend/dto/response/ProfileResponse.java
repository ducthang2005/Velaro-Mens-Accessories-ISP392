package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ProfileResponse {
    private Integer accountId;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private LocalDate dateOfBirth;
    private String avatarUrl;
    private String address;
}
