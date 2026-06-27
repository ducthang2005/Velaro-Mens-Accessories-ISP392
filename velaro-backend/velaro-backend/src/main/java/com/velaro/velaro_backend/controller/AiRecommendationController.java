// File: controller/AiRecommendationController.java
package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.AiRecommendationService;
import com.velaro.velaro_backend.service.NotificationService;
import com.velaro.velaro_backend.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import com.velaro.velaro_backend.service.NotificationService;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.util.JwtUtil;
import com.velaro.velaro_backend.entity.Account;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiRecommendationController {

    private final AiRecommendationService aiRecommendationService;
    private final AccountRepository accountRepository;
    private final NotificationService notificationService;
    private final JwtUtil jwtUtil;

    @PostMapping("/chat")
    public ChatResponse chat(@RequestBody ChatRequest request) {
        return aiRecommendationService.chat(request);
    }

    @PostMapping("/request-support")
    public ResponseEntity<Map<String, String>> requestSupport(
            @RequestHeader("Authorization") String authHeader) {

        // Lấy accountId của khách từ JWT
        String token = authHeader.replace("Bearer ", "");
        String email = jwtUtil.extractEmail(token);

        Account customer = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        // Tìm tất cả staff/admin để gửi notification
        List<Account> staffList = accountRepository.findByRoleIn(List.of("staff", "admin", "manager"));

        for (Account staff : staffList) {
            notificationService.createNotification(
                    staff.getAccountId(),
                    "Khách hàng cần hỗ trợ",
                    "Khách hàng " + customer.getFullName()
                            + " đang cần tư vấn trực tiếp. Vui lòng liên hệ lại qua email: " + customer.getEmail(),
                    "SUPPORT_REQUEST");
        }

        return ResponseEntity.ok(Map.of("message", "Đã gửi yêu cầu hỗ trợ thành công"));
    }
}