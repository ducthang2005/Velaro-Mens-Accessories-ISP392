package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductImageRepository extends JpaRepository<ProductImage, Integer> {
    List<ProductImage> findByProductProductId(int productId);

    List<ProductImage> findByProductProductIdIn(List<Integer> productIds);

    void deleteByProductProductId(int productId);
}
