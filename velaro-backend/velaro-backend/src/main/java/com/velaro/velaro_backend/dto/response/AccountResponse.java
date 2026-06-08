package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class AccountResponse {
    private int accountId;
    private String full_name;
    private String email;
    private String phone;
    private String gender;
    private Timestamp date_of_birth;
    private String avatar_url;
    private String status;
    private Timestamp created_at;
    private Timestamp updated_at;
    private String address;
    private String role;
}