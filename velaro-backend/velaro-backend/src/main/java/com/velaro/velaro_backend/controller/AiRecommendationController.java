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
    public ChatResponse chat(
            @RequestBody ChatRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        Integer accountId = null;
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.replace("Bearer ", "");
                String email = jwtUtil.extractEmail(token);
                accountId = accountRepository.findByEmail(email)
                        .map(Account::getAccountId)
                        .orElse(null);
            } catch (Exception e) {
                // Token không hợp lệ/hết hạn -> coi như khách chưa đăng nhập, không chặn
            }
        }

        return aiRecommendationService.chat(request, accountId);
    }

    @PostMapping("/request-support")
    public ResponseEntity<Map<String, String>> requestSupport(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("message", "Vui lòng đăng nhập để được hỗ trợ trực tiếp"));
        }

        String token = authHeader.replace("Bearer ", "");
        String email = jwtUtil.extractEmail(token);

        Account customer = accountRepository.findByEmail(email)
                .orElse(null);
        if (customer == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Không tìm thấy tài khoản"));
        }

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