package com.velaro.velaro_backend.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import com.velaro.velaro_backend.dto.response.UnreadCountResponseDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.service.NotificationService;

import lombok.RequiredArgsConstructor;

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
            @RequestParam(defaultValue = "10") int size) {

        int accountId = getCurrentAccountId(authentication);
        return notificationService.getNotifications(accountId, PageRequest.of(page, size));
    }

    @GetMapping("/unread-count")
    public UnreadCountResponseDTO getUnreadCount(Authentication authentication) {
        return new UnreadCountResponseDTO(
                notificationService.getUnreadCount(getCurrentAccountId(authentication)));
    }

    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable("id") int notificationId, Authentication authentication) {
        notificationService.markAsRead(notificationId, getCurrentAccountId(authentication));
    }

    @PutMapping("/read-all")
    public void markAllAsRead(Authentication authentication) {
        notificationService.markAllAsRead(getCurrentAccountId(authentication));
    }

    // TODO: chỉnh lại nếu JWT subject của bạn không phải email (vd username)
    private int getCurrentAccountId(Authentication authentication) {
        String email = authentication.getName();
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy account: " + email));
        return account.getAccountId();
    }
}