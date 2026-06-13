package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Shipment")
public class Shipment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "shipmentId")
    private int shipmentId;

    @OneToOne
    @JoinColumn(name = "orderId", nullable = false, unique = true)
    private Order order;

    @Column(name = "trackingCode", length = 200)
    private String trackingCode;

    @Column(name = "shipmentStatus", length = 50)
    private String shipmentStatus = "pending";

    @Column(name = "shippedAt")
    private LocalDateTime shippedAt;

    @Column(name = "deliveredAt")
    private LocalDateTime deliveredAt;
}

