package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Integer> {
    List<Product> findByStatus(String status);

    List<Product> findByCategoryCategoryId(int categoryId);

    List<Product> findByBrandBrandId(int brandId);

    boolean existsByProductName(String productName);

    @Query("SELECT p FROM Product p JOIN FETCH p.category JOIN FETCH p.brand WHERE p.status IS NULL OR p.status <> 'inactive'")
    List<Product> findAllActiveWithCategoryAndBrand();

    @Query("SELECT p FROM Product p WHERE LOWER(p.productName) LIKE LOWER(CONCAT('%', :keyword, '%')) AND (p.status IS NULL OR LOWER(p.status) = LOWER(:status)) ORDER BY p.productName ASC")
    List<Product> searchByNameAndStatus(@Param("keyword") String keyword, @Param("status") String status, Pageable pageable);
}
