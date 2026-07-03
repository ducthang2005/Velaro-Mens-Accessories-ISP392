package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {
    java.util.List<OrderItem> findByOrderOrderId(Integer orderId);

    java.util.List<OrderItem> findByOrderOrderIdIn(List<Integer> orderIds);

    boolean existsByOrderAccountAccountIdAndVariantProductProductIdAndOrderOrderStatusIn(
            Integer accountId,
            Integer productId,
            List<String> statuses);
}
