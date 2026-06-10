package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AccountRequest {

    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String gender;
    private LocalDate dateOfBirth;
    private String address;
}