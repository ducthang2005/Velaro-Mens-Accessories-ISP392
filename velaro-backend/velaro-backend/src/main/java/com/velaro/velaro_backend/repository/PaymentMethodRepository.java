package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;



public interface PaymentMethodRepository extends JpaRepository<PaymentMethod, Integer> {
}
