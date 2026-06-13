package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "PaymentMethod")
public class PaymentMethod {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "paymentMethodId")
    private int paymentMethodId;

    @Column(name = "methodName", nullable = false, length = 100)
    private String methodName;

    @Column(name = "providerName", length = 100)
    private String providerName;

    @Column(name = "description", columnDefinition = "text")
    private String description;
}

