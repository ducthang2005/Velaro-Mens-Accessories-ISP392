package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@Entity
@Table(name = "\"ComboImage\"")
public class ComboImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "imageId")
    private int imageId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "comboId", nullable = false)
    private Combo combo;

    @Column(name = "imageUrl", nullable = false, length = 500)
    private String imageUrl;

    @Column(name = "createdAt")
    private LocalDateTime createdAt = LocalDateTime.now();
}
