// File: service/AiRecommendationService.java
package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.ChatMessageDto;
import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AiRecommendationService {

    private final ProductVariantRepository productVariantRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    public ChatResponse chat(ChatRequest request) {
        // Khong loc theo form nua, lay mot tap san pham lam ngu canh cho AI
        List<Product> candidates = productVariantRepository
                .findCandidateProductsForRecommendation(null, BigDecimal.ZERO, new BigDecimal("999999999"));

        if (candidates.size() > 40) {
            candidates = candidates.subList(0, 40); // gioi han token gui cho AI
        }

        String systemInstruction = buildSystemInstruction(candidates);
        String reply = callGemini(systemInstruction, request.getHistory(), request.getMessage());

        return new ChatResponse(reply);
    }

    private String buildSystemInstruction(List<Product> candidates) {
        StringBuilder sb = new StringBuilder();
        sb.append("Ban la tro ly tu van ban phu kien nam cho shop Velaro. ")
                .append("Tra loi khach hang bang van ban tu nhien, ngan gon, than thien, dung tieng Viet, KHONG tra ve JSON. ")
                .append("Chi nhac den san pham co trong danh sach duoi day, dung dung gia da cho, khong tu bia san pham hay gia khac. ")
                .append("Neu thieu thong tin de tu van chinh xac (ngan sach, phong cach, muc dich su dung...), hay hoi lai khach truoc.\n\n")
                .append("Danh sach san pham hien co (id | ten | thuong hieu | gia tu | mo ta):\n");

        for (Product p : candidates) {
            BigDecimal minPrice = productVariantRepository.findByProductProductId(p.getProductId())
                    .stream()
                    .map(ProductVariant::getPrice)
                    .min(Comparator.naturalOrder())
                    .orElse(null);

            String desc = p.getDescription();
            if (desc != null && desc.length() > 80)
                desc = desc.substring(0, 80);

            sb.append(p.getProductId()).append(" | ")
                    .append(p.getProductName()).append(" | ")
                    .append(p.getBrand().getBrandName()).append(" | ")
                    .append(minPrice == null ? "?" : minPrice + " VND").append(" | ")
                    .append(desc == null ? "" : desc).append("\n");
        }
        return sb.toString();
    }

    private String callGemini(String systemInstruction, List<ChatMessageDto> history, String newMessage) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);

        List<Map<String, Object>> contents = new ArrayList<>();
        if (history != null) {
            for (ChatMessageDto msg : history) {
                String role = "model".equalsIgnoreCase(msg.getRole()) ? "model" : "user";
                contents.add(Map.of("role", role, "parts", List.of(Map.of("text", msg.getContent()))));
            }
        }
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", newMessage))));

        Map<String, Object> body = new HashMap<>();
        body.put("contents", contents);
        body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        Map<?, ?> response = restTemplate.postForObject(geminiApiUrl, entity, Map.class);

        List<?> candidatesList = (List<?>) response.get("candidates");
        Map<?, ?> firstCandidate = (Map<?, ?>) candidatesList.get(0);
        Map<?, ?> contentMap = (Map<?, ?>) firstCandidate.get("content");
        List<?> partsList = (List<?>) contentMap.get("parts");
        Map<?, ?> firstPart = (Map<?, ?>) partsList.get(0);
        return (String) firstPart.get("text");
    }
}