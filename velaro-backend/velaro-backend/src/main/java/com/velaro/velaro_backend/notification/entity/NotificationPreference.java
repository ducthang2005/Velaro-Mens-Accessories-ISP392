package com.velaro.velaro_backend.notification.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "NotificationPreference")
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "preferenceId")
    private Integer preferenceId;

    @Column(name = "accountId", nullable = false)
    private Integer accountId;

    @Column(name = "category", nullable = false, length = 30)
    private String category;

    @Column(name = "inAppEnabled", nullable = false)
    private Boolean inAppEnabled = true;

    @Column(name = "emailEnabled", nullable = false)
    private Boolean emailEnabled = true;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updatedAt", nullable = false)
    private LocalDateTime updatedAt;
}
