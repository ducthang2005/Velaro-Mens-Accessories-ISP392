package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


import java.time.LocalDateTime;
import java.util.List;


public interface OrderRepository extends JpaRepository<Order, Integer> {
    long countByAccountAccountId(Integer accountId);

    @Query("SELECT o.account.accountId, COUNT(o) FROM Order o GROUP BY o.account.accountId")
    List<Object[]> countOrdersGroupedByAccount();

    @Query("SELECT o FROM Order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher ORDER BY o.createdAt DESC")
    List<Order> findAllWithDetailsOrderByCreatedAtDesc();

    @Query("SELECT o FROM Order o JOIN FETCH o.account LEFT JOIN FETCH o.voucher WHERE o.account.accountId = :accountId ORDER BY o.createdAt DESC")
    List<Order> findByAccountIdWithDetailsOrderByCreatedAtDesc(@Param("accountId") Integer accountId);

    java.util.Optional<Order> findByOrderCode(String orderCode);

    java.util.List<Order> findByAccountAccountIdOrderByCreatedAtDesc(Integer accountId);

    java.util.List<Order> findAllByOrderByCreatedAtDesc();

    // Tìm đơn hàng pending được tạo trước thời điểm cutoff
    List<Order> findByOrderStatusAndCreatedAtBefore(String orderStatus, LocalDateTime cutoff);

    List<Order> findByOrderStatus(String orderStatus);
    
    java.util.Optional<Order> findByTrackingCode(String trackingCode);
}
