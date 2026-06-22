package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;



public interface ReviewRepository extends JpaRepository<Review, Integer> {
}
