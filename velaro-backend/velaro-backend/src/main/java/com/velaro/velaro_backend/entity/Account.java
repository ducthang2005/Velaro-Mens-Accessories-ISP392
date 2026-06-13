package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Data
@Entity
@Table(name = "`Account`")
public class Account {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "`accountId`")
    private Integer accountId;

    @Column(name = "`fullName`", nullable = false, length = 255)
    private String fullName;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "`passwordHash`", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "phone", length = 20)
    private String phone;

    @Column(name = "gender", length = 10)
    private String gender;

    @Column(name = "`dateOfBirth`")
    private LocalDate dateOfBirth;

    @Column(name = "`avatarUrl`", length = 500)
    private String avatarUrl;

    @Column(name = "status", length = 50)
    private String status = "active";

    @CreationTimestamp
    @Column(name = "`createdAt`", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "`updatedAt`")
    private LocalDateTime updatedAt;

    @Column(name = "address", columnDefinition = "text")
    private String address;

    @Column(name = "role", length = 50)
    private String role = "customer";
}

