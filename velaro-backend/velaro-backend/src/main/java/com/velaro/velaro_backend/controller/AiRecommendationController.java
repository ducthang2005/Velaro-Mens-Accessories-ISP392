package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.RecommendRequest;
import com.velaro.velaro_backend.dto.response.RecommendedProductResponse;
import com.velaro.velaro_backend.service.AiRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiRecommendationController {

    private final AiRecommendationService aiRecommendationService;

    @PostMapping("/recommend")
    public ResponseEntity<List<RecommendedProductResponse>> recommend(@RequestBody RecommendRequest request) {
        return ResponseEntity.ok(aiRecommendationService.recommend(request));
    }
}