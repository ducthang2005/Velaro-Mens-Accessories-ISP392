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
    @Column(name = "ShipmentID")
    private int shipmentId;

    @OneToOne
    @JoinColumn(name = "OrderID", nullable = false, unique = true)
    private Order order;

    @Column(name = "tracking_code", length = 200)
    private String trackingCode;

    @Column(name = "shipment_status", length = 50)
    private String shipmentStatus = "pending";

    @Column(name = "shipped_at")
    private LocalDateTime shippedAt;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;
}
