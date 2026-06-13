package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Inventory")
public class Inventory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "inventoryId")
    private int inventoryId;

    @OneToOne
    @JoinColumn(name = "variantId", nullable = false, unique = true)
    private ProductVariant variant;

    @Column(name = "quantity", nullable = false)
    private int quantity = 0;

    @Column(name = "lastUpdated")
    private LocalDateTime lastUpdated;
}

