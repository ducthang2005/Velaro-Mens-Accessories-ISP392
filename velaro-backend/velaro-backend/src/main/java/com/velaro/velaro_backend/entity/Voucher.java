package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Voucher")
public class Voucher {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "voucherId")
    private int voucherId;

    @Column(name = "voucherCode", nullable = false, unique = true, length = 100)
    private String voucherCode;

    @Column(name = "voucherName", length = 255)
    private String voucherName;

    @Column(name = "discountType", nullable = false, length = 50)
    private String discountType;

    @Column(name = "discountValue", nullable = false, precision = 15, scale = 2)
    private BigDecimal discountValue;

    @Column(name = "minOrderValue", precision = 15, scale = 2)
    private BigDecimal minOrderValue = BigDecimal.ZERO;

    @Column(name = "minItemQuantity")
    private Integer minItemQuantity = 1;

    @Column(name = "maxDiscount", precision = 15, scale = 2)
    private BigDecimal maxDiscount;

    @Column(name = "startDate")
    private LocalDateTime startDate;

    @Column(name = "endDate")
    private LocalDateTime endDate;

    @Column(name = "usageLimit")
    private Integer usageLimit;

    @Column(name = "usedCount")
    private int usedCount = 0;

    @Column(name = "status", length = 50)
    private String status = "active";
    
    @Column(name = "scope", length = 20)
    private String scope = "public"; // "public" hoặc "targeted"
}
