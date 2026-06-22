package com.velaro.velaro_backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.config.ViettelPostConfig;
import com.velaro.velaro_backend.dto.request.CreateShipmentRequest;
import com.velaro.velaro_backend.dto.request.ShipmentFeeRequest;

@Service
public class ViettelPostService {

    private static final Logger log = LoggerFactory.getLogger(ViettelPostService.class);

    private final ViettelPostConfig config;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    // Token cache
    private String cachedToken;
    private LocalDateTime tokenExpiry;

    public ViettelPostService(ViettelPostConfig config, ObjectMapper objectMapper) {
        this.config = config;
        this.restTemplate = new RestTemplate();
        this.objectMapper = objectMapper;
    }

    // ============================================================
    // AUTH
    // ============================================================

    public String getToken() {
        if (cachedToken != null && tokenExpiry != null && LocalDateTime.now().isBefore(tokenExpiry)) {
            return cachedToken;
        }
        return login();
    }

    private String login() {
        try {
            String url = config.getBaseUrl() + "/user/Login";

            Map<String, String> body = new HashMap<>();
            body.put("USERNAME", config.getUsername());
            body.put("PASSWORD", config.getPassword());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);

            JsonNode data = response.getBody();
            if (data != null && data.has("data")) {
                String token = data.get("data").get("token").asText();
                cachedToken = token;
                tokenExpiry = LocalDateTime.now().plusHours(23); // token valid ~24h
                log.info("ViettelPost login success");
                return token;
            }

            throw new RuntimeException("ViettelPost login failed: " + data);
        } catch (Exception e) {
            log.error("ViettelPost login error: {}", e.getMessage());
            throw new RuntimeException("Cannot authenticate with ViettelPost: " + e.getMessage());
        }
    }

    // ============================================================
    // TÍNH PHÍ VẬN CHUYỂN
    // ============================================================

    public JsonNode calculateFee(ShipmentFeeRequest request) {
        try {
            String url = config.getBaseUrl() + "/order/getPrice";
            HttpEntity<ShipmentFeeRequest> entity = new HttpEntity<>(request, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("calculateFee error: {}", e.getMessage());
            throw new RuntimeException("Không thể tính phí vận chuyển: " + e.getMessage());
        }
    }

    // ============================================================
    // TẠO ĐƠN HÀNG
    // ============================================================

    public JsonNode createOrder(CreateShipmentRequest request) {
        try {
            String url = config.getBaseUrl() + "/order/createOrder";
            HttpEntity<CreateShipmentRequest> entity = new HttpEntity<>(request, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("createOrder error: {}", e.getMessage());
            throw new RuntimeException("Không thể tạo đơn hàng Viettel Post: " + e.getMessage());
        }
    }

    // ============================================================
    // TRACKING
    // ============================================================

    public JsonNode trackOrder(String orderNumber) {
        try {
            String url = config.getBaseUrl() + "/order/trackingOrder/" + orderNumber;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("trackOrder error: {}", e.getMessage());
            throw new RuntimeException("Không thể tra cứu đơn hàng: " + e.getMessage());
        }
    }

    // ============================================================
    // DANH SÁCH TỈNH / QUẬN / PHƯỜNG
    // ============================================================

    public JsonNode getProvinces() {
        try {
            String url = config.getBaseUrl() + "/categories/listProvinceById?provinceId=0";
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("getProvinces error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách tỉnh: " + e.getMessage());
        }
    }

    public JsonNode getDistricts(Integer provinceId) {
        try {
            String url = config.getBaseUrl() + "/categories/listDistrict?provinceId=" + provinceId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("getDistricts error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách quận/huyện: " + e.getMessage());
        }
    }

    public JsonNode getWards(Integer districtId) {
        try {
            String url = config.getBaseUrl() + "/categories/listWards?districtId=" + districtId;
            HttpEntity<Void> entity = new HttpEntity<>(buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.exchange(url, HttpMethod.GET, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("getWards error: {}", e.getMessage());
            throw new RuntimeException("Không thể lấy danh sách phường/xã: " + e.getMessage());
        }
    }

    // ============================================================
    // HỦY ĐƠN HÀNG
    // ============================================================

    public JsonNode cancelOrder(String orderNumber, String note) {
        try {
            String url = config.getBaseUrl() + "/order/UpdateOrder";

            Map<String, Object> body = new HashMap<>();
            body.put("TYPE", 4); // 4 = hủy đơn
            body.put("ORDER_NUMBER", orderNumber);
            body.put("NOTE", note != null ? note : "Hủy đơn hàng");

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, buildHeaders());
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            return response.getBody();
        } catch (Exception e) {
            log.error("cancelOrder error: {}", e.getMessage());
            throw new RuntimeException("Không thể hủy đơn hàng: " + e.getMessage());
        }
    }

    // ============================================================
    // HELPER
    // ============================================================

    private HttpHeaders buildHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Token", getToken());
        return headers;
    }
}