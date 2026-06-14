package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {
    List<ProductVariant> findByProductProductId(int productId);
    Optional<ProductVariant> findBySku(String sku);
    boolean existsBySku(String sku);
    void deleteByProductProductId(int productId);
}