package com.velaro.velaro_backend.dto.request;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class AccountRequest {
    private String full_name;
    private String email;
    private String password;
    private String phone;
    private String gender;
    private Timestamp date_of_birth;
    private String address;
}