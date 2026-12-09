package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.CreateReviewRequest;
import com.velaro.velaro_backend.dto.request.UpdateReviewRequest;
import com.velaro.velaro_backend.dto.response.ReviewResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.Review;
import com.velaro.velaro_backend.service.ReviewService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.OrderItemRepository;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.repository.ReviewRepository;

import java.time.Duration;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

        private final ReviewRepository reviewRepository;
        private final ProductRepository productRepository;
        private final AccountRepository accountRepository;
        private final OrderItemRepository orderItemRepository;

        @Override
        @Transactional
        public ReviewResponse createReview(
                        String email,
                        CreateReviewRequest request) {

                Account account = accountRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

                Product product = productRepository.findById(request.getProductId())
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm"));

                boolean hasPurchased = orderItemRepository
                                .existsByOrderAccountAccountIdAndVariantProductProductIdAndOrderOrderStatusIn(
                                                account.getAccountId(),
                                                product.getProductId(),
                                                List.of("delivered", "completed"));

                if (!hasPurchased) {
                        throw new RuntimeException(
                                        "Bạn chỉ có thể đánh giá sản phẩm đã mua");
                }

                if (reviewRepository
                                .findByAccountAccountIdAndProductProductId(
                                                account.getAccountId(),
                                                product.getProductId())
                                .isPresent()) {

                        throw new RuntimeException(
                                        "Bạn đã đánh giá sản phẩm này rồi");
                }

                Review review = new Review();

                review.setAccount(account);
                review.setProduct(product);
                review.setRating(request.getRating());
                review.setComment(request.getComment());

                Review savedReview = reviewRepository.save(review);
                return toResponse(savedReview);
        }

        @Override
        @Transactional
        public ReviewResponse updateReview(
                        String email,
                        Integer reviewId,
                        UpdateReviewRequest request) {

                Account account = accountRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

                Review review = reviewRepository.findById(reviewId)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));

                if (!review.getAccount().getAccountId().equals(account.getAccountId())) {
                        throw new RuntimeException(
                                        "Bạn không có quyền chỉnh sửa đánh giá này");
                }

                long days = Duration.between(
                                review.getCreatedAt(),
                                LocalDateTime.now()).toDays();

                if (days > 7) {
                        throw new RuntimeException(
                                        "Chỉ được chỉnh sửa đánh giá trong vòng 7 ngày");
                }

                review.setRating(request.getRating());
                review.setComment(request.getComment());

                Review updatedReview = reviewRepository.save(review);
                return toResponse(updatedReview);
        }

        @Override
        @Transactional(readOnly = true)
        public List<ReviewResponse> getReviewsByProductId(Integer productId) {
                List<Review> reviews = reviewRepository.findByProductProductId(productId);
                return reviews.stream()
                                .map(this::toResponse)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public ReviewResponse getMyReviewByProduct(String email, Integer productId) {
                Account account = accountRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

                return reviewRepository
                                .findByAccountAccountIdAndProductProductId(
                                                account.getAccountId(),
                                                productId)
                                .map(this::toResponse)
                                .orElse(null);
        }

        @Override
        @Transactional
        public void deleteReview(
                        String email,
                        Integer reviewId) {

                Account account = accountRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));

                Review review = reviewRepository.findById(reviewId)
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy đánh giá"));

                if (!review.getAccount().getAccountId().equals(account.getAccountId())) {
                        throw new RuntimeException(
                                        "Bạn không có quyền xóa đánh giá này");
                }

                long days = Duration.between(
                                review.getCreatedAt(),
                                LocalDateTime.now()).toDays();

                if (days > 7) {
                        throw new RuntimeException(
                                        "Chỉ được xóa đánh giá trong vòng 7 ngày");
                }

                reviewRepository.delete(review);
        }

        private ReviewResponse toResponse(Review review) {
                ReviewResponse response = new ReviewResponse();
                response.setReviewId(review.getReviewId());
                response.setProductId(review.getProduct().getProductId());
                response.setAccountId(review.getAccount().getAccountId());
                response.setAccountName(review.getAccount().getFullName());
                response.setAccountEmail(review.getAccount().getEmail());
                response.setAccountAvatar(review.getAccount().getAvatarUrl());
                response.setRating(review.getRating());
                response.setComment(review.getComment());
                response.setCreatedAt(review.getCreatedAt());
                response.setUpdatedAt(review.getUpdatedAt());
                return response;
        }
}