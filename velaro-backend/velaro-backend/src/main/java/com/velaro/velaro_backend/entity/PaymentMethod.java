package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "PaymentMethod")
public class PaymentMethod {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PaymentMethodID")
    private int paymentMethodId;

    @Column(name = "method_name", nullable = false, length = 100)
    private String methodName;

    @Column(name = "provider_name", length = 100)
    private String providerName;

    @Column(name = "description", columnDefinition = "NVARCHAR(MAX)")
    private String description;
}
