package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "\"Brand\"")
public class Brand {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "brandId")
    private int brandId;

    @Column(name = "brandName", nullable = false, length = 255)
    private String brandName;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    @Column(name = "logoUrl", length = 500)
    private String logoUrl;
}

