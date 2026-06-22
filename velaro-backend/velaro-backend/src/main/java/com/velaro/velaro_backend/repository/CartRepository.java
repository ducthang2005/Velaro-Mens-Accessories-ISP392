package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface CartRepository extends JpaRepository<Cart, Integer> {
    Optional<Cart> findByAccountAccountId(int accountId);
}
