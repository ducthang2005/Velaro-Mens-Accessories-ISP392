package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "`SecurityLog`")
public class SecurityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "`logId`")
    private Integer logId;

    @Column(name = "email", length = 255)
    private String email;

    @Column(name = "action", length = 100)
    private String action;

    @Column(name = "details", columnDefinition = "text")
    private String details;

    @Column(name = "`ipAddress`", length = 50)
    private String ipAddress = "N/A";

    @CreationTimestamp
    @Column(name = "`timestamp`", updatable = false)
    private LocalDateTime timestamp;
}

