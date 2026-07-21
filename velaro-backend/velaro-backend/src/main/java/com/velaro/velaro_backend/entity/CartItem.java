package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "CartItem")
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cartItemId")
    private int cartItemId;

    @ManyToOne
    @JoinColumn(name = "cartId", nullable = false)
    private Cart cart;

    @ManyToOne
    @JoinColumn(name = "variantId", nullable = true) // Now nullable to support combo
    private ProductVariant variant;

    @Column(name = "comboId", nullable = true)
    private Integer comboId;

    @Column(name = "comboSelections", columnDefinition = "text")
    private String comboSelections;

    @Column(name = "comboVariantIds")
    private String comboVariantIds;

    @Column(name = "quantity", nullable = false)
    private int quantity = 1;

    @Column(name = "addedAt")
    private LocalDateTime addedAt;
}

