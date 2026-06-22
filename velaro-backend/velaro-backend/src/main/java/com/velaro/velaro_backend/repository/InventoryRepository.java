package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;



public interface InventoryRepository extends JpaRepository<Inventory, Integer> {
}
