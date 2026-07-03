package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Integer> {

    Optional<Review> findByAccountAccountIdAndProductProductId(
            Integer accountId,
            Integer productId);

    List<Review> findByProductProductId(Integer productId);

    long countByProductProductId(Integer productId);

    @Query("""
                SELECT AVG(r.rating)
                FROM Review r
                WHERE r.product.productId = :productId
            """)
    Double getAverageRatingByProductId(
            @Param("productId") Integer productId);

    @Query("""
                SELECT r.product.productId, AVG(r.rating), COUNT(r)
                FROM Review r
                WHERE r.product.productId IN :productIds
                GROUP BY r.product.productId
            """)
    List<Object[]> getReviewStatsByProductIds(
            @Param("productIds") List<Integer> productIds);
}