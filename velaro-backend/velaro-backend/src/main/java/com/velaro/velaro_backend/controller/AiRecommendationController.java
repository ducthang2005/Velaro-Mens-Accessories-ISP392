// File: controller/AiRecommendationController.java
package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.service.AiRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiRecommendationController {

    private final AiRecommendationService aiRecommendationService;

    @PostMapping("/chat")
    public ChatResponse chat(@RequestBody ChatRequest request) {
        return aiRecommendationService.chat(request);
    }
}