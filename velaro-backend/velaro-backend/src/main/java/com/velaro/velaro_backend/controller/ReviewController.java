package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.CreateReviewRequest;
import com.velaro.velaro_backend.dto.request.UpdateReviewRequest;
import com.velaro.velaro_backend.dto.response.ReviewResponse;
import com.velaro.velaro_backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

        private final ReviewService reviewService;

        @PostMapping
        public ResponseEntity<ReviewResponse> createReview(
                        Authentication authentication,
                        @Valid @RequestBody CreateReviewRequest request) {

                ReviewResponse response = reviewService.createReview(
                                authentication.getName(),
                                request);

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(response);
        }

        @GetMapping("/product/{productId}")
        public ResponseEntity<List<ReviewResponse>> getReviewsByProduct(
                        @PathVariable Integer productId) {

                return ResponseEntity.ok(reviewService.getReviewsByProductId(productId));
        }

        @GetMapping("/product/{productId}/mine")
        public ResponseEntity<ReviewResponse> getMyReviewByProduct(
                        Authentication authentication,
                        @PathVariable Integer productId) {

                ReviewResponse response = reviewService.getMyReviewByProduct(
                                authentication.getName(),
                                productId);

                return response == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(response);
        }

        @PutMapping("/{reviewId}")
        public ResponseEntity<ReviewResponse> updateReview(
                        Authentication authentication,
                        @PathVariable Integer reviewId,
                        @Valid @RequestBody UpdateReviewRequest request) {

                ReviewResponse response = reviewService.updateReview(
                                authentication.getName(),
                                reviewId,
                                request);

                return ResponseEntity.ok(response);
        }

        @DeleteMapping("/{reviewId}")
        public ResponseEntity<Void> deleteReview(
                        Authentication authentication,
                        @PathVariable Integer reviewId) {

                reviewService.deleteReview(
                                authentication.getName(),
                                reviewId);

                return ResponseEntity.noContent().build();
        }
}