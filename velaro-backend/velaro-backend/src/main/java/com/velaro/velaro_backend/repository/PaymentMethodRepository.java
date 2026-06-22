package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.Optional;

public interface PaymentMethodRepository extends JpaRepository<PaymentMethod, Integer> {
    Optional<PaymentMethod> findByMethodName(String methodName);
}
