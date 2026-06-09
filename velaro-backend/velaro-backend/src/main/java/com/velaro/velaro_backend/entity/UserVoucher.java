package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "UserVoucher")
public class UserVoucher {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UserVoucherID")
    private int userVoucherId;

    @ManyToOne
    @JoinColumn(name = "AccountID", nullable = false)
    private Account account;

    @ManyToOne
    @JoinColumn(name = "VoucherID", nullable = false)
    private Voucher voucher;

    @Column(name = "used_at")
    private LocalDateTime usedAt;

    @Column(name = "status", length = 50)
    private String status = "available";
}
