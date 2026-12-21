package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;


import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.Optional;


public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    java.util.List<Payment> findByOrderOrderId(Integer orderId);

    java.util.List<Payment> findByOrderOrderIdIn(java.util.List<Integer> orderIds);

    @Query("SELECT p FROM Payment p JOIN FETCH p.order JOIN FETCH p.paymentMethod WHERE p.order.orderId IN :orderIds")
    java.util.List<Payment> findByOrderOrderIdInWithMethod(@Param("orderIds") java.util.List<Integer> orderIds);

    Optional<Payment> findFirstByOrderOrderIdAndPaymentStatus(Integer orderId, String paymentStatus);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.order.account.accountId = :accountId AND p.paymentStatus = 'completed'")
    BigDecimal sumAmountByAccount(@Param("accountId") Integer accountId);

    @Query("SELECT p.order.account.accountId, SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'completed' GROUP BY p.order.account.accountId")
    java.util.List<Object[]> sumCompletedAmountGroupedByAccount();
}