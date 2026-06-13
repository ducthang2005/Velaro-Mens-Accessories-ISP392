package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "Notification")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notificationId")
    private int notificationId;

    @ManyToOne
    @JoinColumn(name = "accountId", nullable = false)
    private Account account;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "message", columnDefinition = "text")
    private String message;

    @Column(name = "type", length = 50)
    private String type;

    @Column(name = "isRead")
    private Boolean isRead = false;

    @Column(name = "createdAt")
    private LocalDateTime createdAt;
}

