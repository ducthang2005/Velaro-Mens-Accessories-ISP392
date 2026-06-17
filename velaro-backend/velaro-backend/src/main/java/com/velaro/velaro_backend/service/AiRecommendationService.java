package com.velaro.velaro_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.dto.request.RecommendRequest;
import com.velaro.velaro_backend.dto.response.ProductResponse;
import com.velaro.velaro_backend.dto.response.RecommendedProductResponse;
import com.velaro.velaro_backend.entity.Product;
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
    private final ProductService productService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    public List<RecommendedProductResponse> recommend(RecommendRequest request) {
        BigDecimal minPrice = request.getMinPrice() != null ? request.getMinPrice() : BigDecimal.ZERO;
        BigDecimal maxPrice = request.getMaxPrice() != null ? request.getMaxPrice() : new BigDecimal("999999999");

        List<Product> candidates = productVariantRepository
                .findCandidateProductsForRecommendation(request.getCategoryId(), minPrice, maxPrice);

        if (candidates.isEmpty()) {
            return Collections.emptyList();
        }
        if (candidates.size() > 40) {
            candidates = candidates.subList(0, 40); // gioi han token gui cho AI
        }

        String prompt = buildPrompt(request, candidates);
        String aiResponseText = callGemini(prompt);
        Map<Integer, String> idToReason = parseAiResponse(aiResponseText);

        List<RecommendedProductResponse> result = new ArrayList<>();
        for (Map.Entry<Integer, String> entry : idToReason.entrySet()) {
            try {
                ProductResponse product = productService.getProductById(entry.getKey());
                BigDecimal price = productVariantRepository.findByProductProductId(entry.getKey())
                        .stream()
                        .map(com.velaro.velaro_backend.entity.ProductVariant::getPrice)
                        .min(Comparator.naturalOrder())
                        .orElse(null);
                result.add(new RecommendedProductResponse(product, price, entry.getValue()));
            } catch (Exception e) {
                // San pham AI chon co the da bi xoa/doi trang thai, bo qua
            }
        }
        return result;
    }

    private String buildPrompt(RecommendRequest request, List<Product> candidates) {
        StringBuilder sb = new StringBuilder();
        sb.append("Ban la tu van vien ban phu kien nam. Khach hang co nhu cau:\n");
        if (request.getOccasion() != null)
            sb.append("- Muc dich su dung: ").append(request.getOccasion()).append("\n");
        if (request.getStylePreference() != null)
            sb.append("- Phong cach ua thich: ").append(request.getStylePreference()).append("\n");
        sb.append("- Khoang gia: ").append(request.getMinPrice()).append(" - ").append(request.getMaxPrice())
                .append(" VND\n");
        sb.append("\nDanh sach san pham hien co (id | ten | thuong hieu | mo ta):\n");
        for (Product p : candidates) {
            String desc = p.getDescription();
            if (desc != null && desc.length() > 100)
                desc = desc.substring(0, 100);
            sb.append(p.getProductId()).append(" | ")
                    .append(p.getProductName()).append(" | ")
                    .append(p.getBrand().getBrandName()).append(" | ")
                    .append(desc == null ? "" : desc).append("\n");
        }
        sb.append("\nChon toi da 5 san pham phu hop nhat. CHI tra ve JSON thuan, dung format:\n");
        sb.append("[{\"productId\": 1, \"reason\": \"ly do ngan gon bang tieng Viet\"}]");
        return sb.toString();
    }

    private String callGemini(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);

        Map<String, Object> part = Map.of("text", prompt);
        Map<String, Object> content = Map.of("parts", List.of(part));
        Map<String, Object> generationConfig = Map.of("response_mime_type", "application/json");
        Map<String, Object> body = Map.of("contents", List.of(content), "generationConfig", generationConfig);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        Map<?, ?> response = restTemplate.postForObject(geminiApiUrl, entity, Map.class);

        List<?> candidatesList = (List<?>) response.get("candidates");
        Map<?, ?> firstCandidate = (Map<?, ?>) candidatesList.get(0);
        Map<?, ?> contentMap = (Map<?, ?>) firstCandidate.get("content");
        List<?> partsList = (List<?>) contentMap.get("parts");
        Map<?, ?> firstPart = (Map<?, ?>) partsList.get(0);
        return (String) firstPart.get("text");
    }

    private Map<Integer, String> parseAiResponse(String json) {
        Map<Integer, String> result = new LinkedHashMap<>();
        try {
            JsonNode arr = objectMapper.readTree(json);
            for (JsonNode node : arr) {
                result.put(node.get("productId").asInt(), node.get("reason").asText());
            }
        } catch (Exception e) {
            throw new RuntimeException("Khong doc duoc ket qua tu AI: " + e.getMessage());
        }
        return result;
    }
}