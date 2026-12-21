package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InventoryRepository extends JpaRepository<Inventory, Integer> {
    Optional<Inventory> findByVariant_VariantId(int variantId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Inventory i WHERE i.variant.variantId = :variantId")
    Optional<Inventory> findByVariant_VariantIdForUpdate(@Param("variantId") int variantId);

    @Query("SELECT i.variant.variantId, i.quantity FROM Inventory i WHERE i.variant.variantId IN :variantIds")
    List<Object[]> findQuantitiesByVariantIds(@Param("variantIds") Collection<Integer> variantIds);

    @Query("SELECT i FROM Inventory i JOIN FETCH i.variant v JOIN FETCH v.product p JOIN FETCH p.category JOIN FETCH p.brand")
    List<Inventory> findAllWithVariantDetails();
}
