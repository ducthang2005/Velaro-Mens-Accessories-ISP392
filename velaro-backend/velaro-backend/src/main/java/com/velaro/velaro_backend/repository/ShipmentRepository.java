package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Integer> {
    Optional<Shipment> findByOrderOrderId(int orderId);
}
