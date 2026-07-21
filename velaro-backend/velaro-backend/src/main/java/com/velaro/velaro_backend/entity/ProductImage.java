package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "ProductImage", indexes = {
    @Index(name = "idx_productimage_productid", columnList = "productId")
})
public class ProductImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "imageId")
    private int imageId;

    @ManyToOne
    @JoinColumn(name = "productId", nullable = false)
    private Product product;

    @Column(name = "imageUrl", nullable = false, length = 500)
    private String imageUrl;

    @Column(name = "altText", length = 255)
    private String altText;

    @Column(name = "isThumbnail")
    private boolean isThumbnail = false;
}
