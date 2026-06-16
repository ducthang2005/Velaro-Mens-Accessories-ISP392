package com.velaro.velaro_backend.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CustomerDTO {
    private Integer accountId;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private LocalDate dateOfBirth;
    private String avatarUrl;
    private String status;
    private String address;
    private String role;
    
    private long totalOrders;
    private BigDecimal totalSpent;
}
