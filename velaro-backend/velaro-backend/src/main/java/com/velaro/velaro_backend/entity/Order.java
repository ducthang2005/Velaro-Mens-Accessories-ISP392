package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "[Order]", indexes = {
    @Index(name = "idx_order_account", columnList = "accountId"),
    @Index(name = "idx_order_status", columnList = "orderStatus"),
    @Index(name = "idx_order_created", columnList = "createdAt"),
    @Index(name = "idx_order_voucher", columnList = "voucherId")
})
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "orderId")
    private int orderId;

    @ManyToOne
    @JoinColumn(name = "accountId", nullable = false)
    private Account account;

    @ManyToOne
    @JoinColumn(name = "voucherId")
    private Voucher voucher;

    @Column(name = "orderCode", nullable = false, unique = true, length = 100)
    private String orderCode;

    @Column(name = "shippingFee", precision = 15, scale = 2)
    private BigDecimal shippingFee = BigDecimal.ZERO;

    @Column(name = "orderStatus", length = 50)
    private String orderStatus = "pending";

    @Column(name = "trackingCode", length = 100)
    private String trackingCode;

    @Column(name = "shippingService", length = 50)
    private String shippingService;

    @Column(name = "shippingName", length = 255)
    private String shippingName;

    @Column(name = "shippingPhone", length = 20)
    private String shippingPhone;

    @Column(name = "shippingAddress", columnDefinition = "text")
    private String shippingAddress;

    @Column(name = "shippingWardCode", length = 50)
    private String shippingWardCode;

    @Column(name = "shippingDistrictId")
    private Integer shippingDistrictId;

    @Column(name = "createdAt")
    private LocalDateTime createdAt;

    @org.hibernate.annotations.UpdateTimestamp
    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;
}