package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table(name = "\"Combo\"")
public class Combo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "comboId")
    private int comboId;

    @Column(name = "comboName", nullable = false, length = 255)
    private String comboName;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    @Column(name = "price")
    private Double price;

    @Column(name = "originalPrice")
    private Double originalPrice;

    @Column(name = "imageUrl", length = 500)
    private String imageUrl;

    @Column(name = "status", length = 50)
    private String status = "active"; // active, inactive

    @Column(name = "createdAt")
    private LocalDateTime createdAt;

    @Column(name = "updatedAt")
    private LocalDateTime updatedAt;

    @Transient
    private List<String> itemImages;
}
