// File: service/AiRecommendationService.java
package com.velaro.velaro_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.dto.request.ChatMessageDto;
import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.ComboRepository;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AiRecommendationService {

    private final ProductVariantRepository productVariantRepository;
    private final ComboRepository comboRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    // Giới hạn số lượt chat AI mỗi khách/ngày (lưu in-memory, tương tự OTP store)
    private final Map<Integer, DailyUsage> dailyUsageStore = new ConcurrentHashMap<>();
    private static final int DAILY_CHAT_LIMIT = 20;

    // Giới hạn số sản phẩm gợi ý tối đa cho mỗi lượt chat (mỗi lần gọi Gemini)
    private static final int MAX_PRODUCTS_PER_REPLY = 5;

    private static class DailyUsage {
        LocalDate date;
        int count;
    }

    public ChatResponse chat(ChatRequest request, Integer accountId) {
        if (accountId != null) {
            DailyUsage usage = dailyUsageStore.computeIfAbsent(accountId, k -> new DailyUsage());
            LocalDate today = LocalDate.now();
            synchronized (usage) {
                if (!today.equals(usage.date)) {
                    usage.date = today;
                    usage.count = 0;
                }
                if (usage.count >= DAILY_CHAT_LIMIT) {
                    return new ChatResponse(
                            "Bạn đã sử dụng hết " + DAILY_CHAT_LIMIT + " lượt tư vấn AI hôm nay. " +
                                    "Vui lòng quay lại vào ngày mai hoặc bấm \"Gặp nhân viên\" để được hỗ trợ trực tiếp.",
                            Collections.emptyList());
                }
                usage.count++;
            }
        }

        List<Product> candidates = productVariantRepository
                .findCandidateProductsForRecommendation(null, BigDecimal.ZERO, new BigDecimal("999999999"));

        if (candidates.size() > 40) {
            candidates = candidates.subList(0, 40);
        }

        List<com.velaro.velaro_backend.entity.Combo> combos = comboRepository.findByStatus("active");

        String systemInstruction = buildSystemInstruction(candidates, combos);
        return callGemini(systemInstruction, request.getHistory(), request.getMessage());
    }

    private String buildSystemInstruction(List<Product> candidates, List<com.velaro.velaro_backend.entity.Combo> combos) {
        StringBuilder sb = new StringBuilder();
        sb.append("Ban la tro ly tu van ban phu kien nam cho shop Velaro. ")
                .append("Tra loi bang tieng Viet, ngan gon, than thien. ")
                .append("Neu thieu thong tin hay hoi lai truoc.\n\n")
                .append("QUAN TRONG: Luon tra ve dung dinh dang JSON sau, KHONG them gi ngoai JSON:\n")
                .append("{\n")
                .append("  \"reply\": \"<noi dung tra loi tu nhien cho khach, tuyet doi KHONG kem theo ID cua san pham hay combo trong cau tra loi>\",\n")
                .append("  \"productIds\": [<danh sach id cac san pham ban NHAC DEN trong reply, de trong neu khong nhac san pham nao>],\n")
                .append("  \"comboIds\": [<danh sach id cac combo ban NHAC DEN trong reply, de trong neu khong nhac combo nao>]\n")
                .append("}\n\n")
                .append("Chi nhac san pham co trong danh sach duoi day, dung gia da cho:\n")
                .append("id | ten | thuong hieu | gia tu | mo ta\n");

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

        if (combos != null && !combos.isEmpty()) {
            sb.append("\nNgoài ra, hieu shop con co cac Combo sau (uu tien goi y neu khach hoi mua combo hoac theo phong cach):\n");
            sb.append("id | ten | gia | mo ta\n");
            for (com.velaro.velaro_backend.entity.Combo c : combos) {
                String desc = c.getDescription();
                if (desc != null && desc.length() > 80)
                    desc = desc.substring(0, 80);
                sb.append(c.getComboId()).append(" | ")
                        .append(c.getComboName()).append(" | ")
                        .append(c.getPrice() != null ? c.getPrice() + " VND" : "?").append(" | ")
                        .append(desc == null ? "" : desc).append("\n");
            }
        }
        return sb.toString();
    }

    private ChatResponse callGemini(String systemInstruction, List<ChatMessageDto> history, String newMessage) {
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
        // Ép Gemini trả JSON
        body.put("generationConfig", Map.of("responseMimeType", "application/json"));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        Map<?, ?> response = restTemplate.postForObject(geminiApiUrl, entity, Map.class);

        List<?> candidatesList = (List<?>) response.get("candidates");
        Map<?, ?> firstCandidate = (Map<?, ?>) candidatesList.get(0);
        Map<?, ?> contentMap = (Map<?, ?>) firstCandidate.get("content");
        List<?> partsList = (List<?>) contentMap.get("parts");
        Map<?, ?> firstPart = (Map<?, ?>) partsList.get(0);
        String rawText = (String) firstPart.get("text");

        // Parse JSON từ Gemini
        try {
            JsonNode node = objectMapper.readTree(rawText);
            String reply = node.path("reply").asText("Xin lỗi, mình chưa thể trả lời lúc này.");

            List<Long> productIds = new ArrayList<>();
            JsonNode idsNode = node.path("productIds");
            if (idsNode.isArray()) {
                for (JsonNode idNode : idsNode) {
                    if (productIds.size() >= MAX_PRODUCTS_PER_REPLY) break;
                    productIds.add(idNode.asLong());
                }
            }
            List<Integer> comboIds = new ArrayList<>();
            JsonNode comboIdsNode = node.path("comboIds");
            if (comboIdsNode.isArray()) {
                for (JsonNode idNode : comboIdsNode) {
                    if (comboIds.size() >= MAX_PRODUCTS_PER_REPLY) break;
                    comboIds.add(idNode.asInt());
                }
            }
            return new ChatResponse(reply, productIds, comboIds);
        } catch (Exception e) {
            // Fallback nếu parse lỗi
            return new ChatResponse(rawText, Collections.emptyList(), Collections.emptyList());
        }
    }
}