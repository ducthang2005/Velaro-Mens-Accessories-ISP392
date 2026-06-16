package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.order.account.accountId = :accountId AND p.paymentStatus = 'success'")
    BigDecimal sumAmountByAccount(@Param("accountId") Integer accountId);
}
