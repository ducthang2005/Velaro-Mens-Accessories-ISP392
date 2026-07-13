package com.velaro.velaro_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.config.GhnConfig;
import com.velaro.velaro_backend.dto.request.GhnCreateOrderRequest;
import com.velaro.velaro_backend.dto.request.GhnFeeRequest;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GhnService {

    private static final Logger log = LoggerFactory.getLogger(GhnService.class);

    private final GhnConfig ghnConfig;
    private final RestTemplate restTemplate;

    // ============================================================
    // TÍNH PHÍ VẬN CHUYỂN
    // ============================================================
    public JsonNode calculateFee(GhnFeeRequest request) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/v2/shipping-order/fee";
            HttpEntity<GhnFeeRequest> entity = new HttpEntity<>(request, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN calculateFee error: {}", e.getMessage());
            throw new RuntimeException("Không thể tính phí vận chuyển GHN: " + e.getMessage());
        }
    }

    // ============================================================
    // TẠO ĐƠN HÀNG VẬN CHUYỂN
    // ============================================================
    public JsonNode createOrder(GhnCreateOrderRequest request) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/v2/shipping-order/create";
            // Log payload để debug
            try {
                log.info("[GHN] create-order payload: {}", new ObjectMapper().writeValueAsString(request));
            } catch (Exception ignore) {}
            HttpEntity<GhnCreateOrderRequest> entity = new HttpEntity<>(request, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (HttpClientErrorException e) {
            // GHN trả 4xx: lấy body lỗi và trả về dưới dạng JsonNode
            log.error("[GHN] createOrder 4xx: status={} body={}", e.getStatusCode(), e.getResponseBodyAsString());
            try {
                return new ObjectMapper().readTree(e.getResponseBodyAsString());
            } catch (Exception parseEx) {
                throw new RuntimeException("GHN error: " + e.getResponseBodyAsString());
            }
        } catch (Exception e) {
            log.error("[GHN] createOrder error: {}", e.getMessage());
            throw new RuntimeException("A GHN system error: " + e.getMessage());
        }
    }

    // ============================================================
    // TRACKING ĐƠN HÀNG
    // ============================================================
    public JsonNode trackOrder(String orderCode) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/v2/shipping-order/detail";
            Map<String, String> body = new HashMap<>();
            body.put("order_code", orderCode);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN trackOrder error: {}", e.getMessage());
            throw new RuntimeException("Không thể tra cứu đơn GHN: " + e.getMessage());
        }
    }

    // ============================================================
    // HỦY ĐƠN HÀNG
    // ============================================================
    public JsonNode cancelOrder(String orderCode) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/v2/switch-status/cancel";
            Map<String, Object> body = new HashMap<>();
            body.put("order_codes", List.of(orderCode));
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN cancelOrder error: {}", e.getMessage());
            throw new RuntimeException("Không thể hủy đơn GHN: " + e.getMessage());
        }
    }

    /**
     * Lấy WardCode hợp lệ đầu tiên của một districtId từ GHN master data.
     * Dùng khi order không có shippingWardCode.
     */
    public String getFirstWardCode(int districtId) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/master-data/ward?district_id=" + districtId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            JsonNode body = response.getBody();
            if (body != null && body.has("data") && body.get("data").isArray() && body.get("data").size() > 0) {
                return body.get("data").get(0).get("WardCode").asText();
            }
        } catch (Exception e) {
            log.warn("[GHN] getFirstWardCode districtId={} error: {}", districtId, e.getMessage());
        }
        return null;
    }

    /**
     * Validate wardCode against GHN master data for a given district.
     * If the wardCode exists in GHN's list, return it.
     * If not (or null), return the first valid wardCode from that district.
     * Returns null if the district has no wards in GHN at all.
     */
    public String validateOrFindWardCode(int districtId, String wardCode) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/master-data/ward?district_id=" + districtId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            JsonNode body = response.getBody();
            if (body != null && body.has("data") && body.get("data").isArray() && body.get("data").size() > 0) {
                JsonNode wards = body.get("data");
                // If wardCode from DB exists in GHN's list, use it
                if (wardCode != null && !wardCode.isBlank()) {
                    for (JsonNode ward : wards) {
                        if (ward.has("WardCode") && wardCode.equals(ward.get("WardCode").asText())) {
                            log.info("[GHN] wardCode={} validated OK for districtId={}", wardCode, districtId);
                            return wardCode;
                        }
                    }
                    log.warn("[GHN] wardCode={} NOT found in GHN for districtId={}, using first available", wardCode, districtId);
                }
                // Return first valid ward
                return wards.get(0).get("WardCode").asText();
            }
            log.warn("[GHN] No wards returned for districtId={}", districtId);
        } catch (Exception e) {
            log.warn("[GHN] validateOrFindWardCode districtId={} error: {}", districtId, e.getMessage());
        }
        return null;
    }

    // ============================================================
    // DANH MỤC ĐỊA CHỈ
    // ============================================================
    public JsonNode getProvinces() {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/master-data/province";
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN getProvinces error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách tỉnh GHN: " + e.getMessage());
        }
    }

    public JsonNode getDistricts(int provinceId) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/master-data/district?province_id=" + provinceId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN getDistricts error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách quận GHN: " + e.getMessage());
        }
    }

    public JsonNode getWards(int districtId) {
        try {
            String url = ghnConfig.getBaseUrl() + "/shiip/public-api/master-data/ward?district_id=" + districtId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("GHN getWards error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách phường GHN: " + e.getMessage());
        }
    }

    // ============================================================
    // HELPER
    // ============================================================
    private HttpHeaders buildHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Token", ghnConfig.getToken());
        headers.set("ShopId", String.valueOf(ghnConfig.getShopId()));
        return headers;
    }
}
