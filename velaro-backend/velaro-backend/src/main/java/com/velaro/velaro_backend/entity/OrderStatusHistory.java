package com.velaro.velaro_backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "OrderStatusHistory", indexes = {
    @Index(name = "ix_OrderStatusHistory_order_created", columnList = "orderId, createdAt")
})
public class OrderStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "historyId")
    private Integer historyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "orderId", nullable = false)
    private Order order;

    @Column(name = "fromStatus", length = 50)
    private String fromStatus;

    @Column(name = "toStatus", nullable = false, length = 50)
    private String toStatus;

    @Column(name = "changedBy", nullable = false, length = 50)
    private String changedBy = "SYSTEM";

    @Column(name = "note", length = 500)
    private String note;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
