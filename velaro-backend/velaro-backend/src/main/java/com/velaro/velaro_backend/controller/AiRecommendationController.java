package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.AiRecommendationService;
import com.velaro.velaro_backend.service.NotificationService;

import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiRecommendationController {

    private final AiRecommendationService aiRecommendationService;
    private final AccountRepository accountRepository;
    private final NotificationService notificationService;

    @PostMapping("/chat")
    public ChatResponse chat(@RequestBody ChatRequest request, Authentication authentication) {
        Integer accountId = null;
        if (authentication != null && authentication.getName() != null) {
            Account account = accountRepository.findByEmail(authentication.getName()).orElse(null);
            if (account != null) {
                accountId = account.getAccountId();
            }
        }
        return aiRecommendationService.chat(request, accountId);
    }

    @PostMapping("/request-support")
    public ResponseEntity<Map<String, String>> requestSupport(Authentication authentication) {
        Account customer = accountRepository.findByEmail(authentication.getName())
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