package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CreateReviewRequest;
import com.velaro.velaro_backend.dto.request.UpdateReviewRequest;
import com.velaro.velaro_backend.dto.response.ReviewResponse;

import java.util.List;

public interface ReviewService {

    ReviewResponse createReview(
            String email,
            CreateReviewRequest request);

    ReviewResponse updateReview(
            String email,
            Integer reviewId,
            UpdateReviewRequest request);

    void deleteReview(
            String email,
            Integer reviewId);

    List<ReviewResponse> getReviewsByProductId(Integer productId);

    ReviewResponse getMyReviewByProduct(String email, Integer productId);
}