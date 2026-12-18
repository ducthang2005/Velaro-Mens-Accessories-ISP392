package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {
        List<ProductVariant> findByProductProductId(int productId);

        List<ProductVariant> findByProductProductIdIn(List<Integer> productIds);

        Optional<ProductVariant> findBySku(String sku);

        boolean existsBySku(String sku);

        void deleteByProductProductId(int productId);

        @Query("SELECT v FROM ProductVariant v JOIN FETCH v.product p JOIN FETCH p.category JOIN FETCH p.brand")
        List<ProductVariant> findAllWithProductDetails();

        @Query("SELECT DISTINCT pv.product FROM ProductVariant pv " +
                        "WHERE pv.status = 'active' AND pv.product.status = 'active' " +
                        "AND (:categoryId IS NULL OR pv.product.category.categoryId = :categoryId) " +
                        "AND pv.price BETWEEN :minPrice AND :maxPrice")
        List<Product> findCandidateProductsForRecommendation(@Param("categoryId") Integer categoryId,
                        @Param("minPrice") BigDecimal minPrice,
                        @Param("maxPrice") BigDecimal maxPrice);
}
