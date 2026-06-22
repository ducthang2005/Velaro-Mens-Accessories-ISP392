package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Integer> {
    List<Product> findByStatus(String status);
    List<Product> findByCategoryCategoryId(int categoryId);
    List<Product> findByBrandBrandId(int brandId);
    boolean existsByProductName(String productName);
    
}
