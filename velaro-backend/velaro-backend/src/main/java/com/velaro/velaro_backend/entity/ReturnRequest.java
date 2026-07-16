package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "ReturnRequest")
public class ReturnRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "returnId")
    private int returnId;

    @ManyToOne
    @JoinColumn(name = "orderId", nullable = false)
    private Order order;

    @ManyToOne
    @JoinColumn(name = "accountId", nullable = false)
    private Account account;

    @Column(name = "reason", nullable = false, length = 255)
    private String reason;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    @Column(name = "returnStatus", length = 50)
    private String returnStatus = "pending";

    @Column(name = "refundAmount", precision = 15, scale = 2)
    private BigDecimal refundAmount;

    @Column(name = "refundTransactionCode", length = 200)
    private String refundTransactionCode;

    @ManyToOne
    @JoinColumn(name = "reviewedBy")
    private Account reviewedByAccount;

    @Column(name = "reviewedAt")
    private LocalDateTime reviewedAt;

    @Column(name = "rejectReason", length = 500)
    private String rejectReason;

    @Column(name = "createdAt")
    private LocalDateTime createdAt = LocalDateTime.now();

    @org.hibernate.annotations.UpdateTimestamp
    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;
}