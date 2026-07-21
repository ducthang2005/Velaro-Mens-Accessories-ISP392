package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "OrderItem", indexes = {
    @Index(name = "idx_orderitem_orderid", columnList = "orderId")
})
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "orderItemId")
    private int orderItemId;

    @ManyToOne
    @JoinColumn(name = "orderId", nullable = false)
    private Order order;

    @ManyToOne
    @JoinColumn(name = "variantId")
    private ProductVariant variant;

    @Column(name = "comboId")
    private Integer comboId;

    @Column(name = "comboSelections", length = 1000)
    private String comboSelections;

    @Column(name = "comboVariantIds")
    private String comboVariantIds;

    @Column(name = "quantity", nullable = false)
    private int quantity = 1;

    @Column(name = "addedAt")
    private LocalDateTime addedAt;
}

