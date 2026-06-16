package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {
    long countByAccountAccountId(Integer accountId);
}
