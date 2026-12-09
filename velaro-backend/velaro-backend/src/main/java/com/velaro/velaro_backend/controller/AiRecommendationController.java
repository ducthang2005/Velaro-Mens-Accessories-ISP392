package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.request.ChatRequest;
import com.velaro.velaro_backend.dto.response.ChatResponse;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.AiRecommendationService;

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
    private final NotificationDispatchService notificationDispatchService;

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
            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(staff.getAccountId())
                    .title("Khách hàng cần hỗ trợ")
                    .message("Khách hàng " + customer.getFullName()
                            + " đang cần tư vấn trực tiếp. Vui lòng liên hệ lại qua email: " + customer.getEmail())
                    .type(NotificationType.SUPPORT_REQUEST)
                    .category(NotificationCategory.SUPPORT.name())
                    .actionUrl("/staff/support")
                    .referenceType("AI_SUPPORT")
                    .referenceId(String.valueOf(customer.getAccountId()))
                    .mandatory(true)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());
        }

        return ResponseEntity.ok(Map.of("message", "Đã gửi yêu cầu hỗ trợ thành công"));
    }
}