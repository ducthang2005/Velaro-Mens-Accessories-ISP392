package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;


import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;


public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    java.util.List<Payment> findByOrderOrderId(Integer orderId);

    java.util.List<Payment> findByOrderOrderIdIn(java.util.List<Integer> orderIds);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.order.account.accountId = :accountId AND p.paymentStatus = 'completed'")
    BigDecimal sumAmountByAccount(@Param("accountId") Integer accountId);
}
