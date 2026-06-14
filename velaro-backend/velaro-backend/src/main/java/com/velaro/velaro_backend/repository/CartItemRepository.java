package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Integer> {
    List<CartItem> findByCartCartId(int cartId);
    Optional<CartItem> findByCartCartIdAndVariantVariantId(int cartId, int variantId);
}