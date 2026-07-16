package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "ReturnItem")
public class ReturnItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "returnItemId")
    private int returnItemId;

    @ManyToOne
    @JoinColumn(name = "returnId", nullable = false)
    private ReturnRequest returnRequest;

    @ManyToOne
    @JoinColumn(name = "orderItemId", nullable = false)
    private OrderItem orderItem;

    @Column(name = "quantity", nullable = false)
    private int quantity = 1;

    @Column(name = "imageUrls", columnDefinition = "text")
    private String imageUrls;
}