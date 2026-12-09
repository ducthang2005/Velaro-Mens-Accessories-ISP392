package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import com.velaro.velaro_backend.dto.response.UnreadCountResponseDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final AccountRepository accountRepository;

    @GetMapping
    public Page<NotificationResponseDTO> getNotifications(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category) {

        int accountId = getCurrentAccountId(authentication);
        return notificationService.getNotifications(accountId, category, PageRequest.of(page, size));
    }

    @GetMapping("/unread-count")
    public UnreadCountResponseDTO getUnreadCount(Authentication authentication) {
        return new UnreadCountResponseDTO(
                notificationService.getUnreadCount(getCurrentAccountId(authentication)));
    }

    @RequestMapping(value = "/{id}/read", method = {RequestMethod.PUT, RequestMethod.PATCH})
    public void markAsRead(@PathVariable("id") int notificationId, Authentication authentication) {
        notificationService.markAsRead(notificationId, getCurrentAccountId(authentication));
    }

    @PutMapping("/read-all")
    public void markAllAsRead(Authentication authentication) {
        notificationService.markAllAsRead(getCurrentAccountId(authentication));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteNotification(
            @PathVariable("id") int notificationId,
            Authentication authentication) {
        notificationService.deleteNotification(notificationId, getCurrentAccountId(authentication));
        return ResponseEntity.ok(Map.of("message", "Đã xóa thông báo"));
    }

    @DeleteMapping("/read")
    public ResponseEntity<Map<String, Object>> deleteAllRead(Authentication authentication) {
        int deleted = notificationService.deleteAllRead(getCurrentAccountId(authentication));
        return ResponseEntity.ok(Map.of("deleted", deleted));
    }

    private int getCurrentAccountId(Authentication authentication) {
        String email = authentication.getName();
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy account: " + email));
        return account.getAccountId();
    }
}
