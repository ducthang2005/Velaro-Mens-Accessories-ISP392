package com.velaro.velaro_backend.notification.controller;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.dto.NotificationPreferenceDto;
import com.velaro.velaro_backend.notification.service.NotificationPreferenceService;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications/preferences")
@RequiredArgsConstructor
public class NotificationPreferenceController {

    private final NotificationPreferenceService preferenceService;
    private final AccountRepository accountRepository;

    @GetMapping
    public List<NotificationPreferenceDto> getPreferences(Authentication authentication) {
        return preferenceService.getPreferences(getCurrentAccountId(authentication));
    }

    @PutMapping
    public List<NotificationPreferenceDto> updatePreferences(
            Authentication authentication,
            @RequestBody List<NotificationPreferenceDto> requests) {
        return preferenceService.updatePreferences(getCurrentAccountId(authentication), requests);
    }

    private int getCurrentAccountId(Authentication authentication) {
        String email = authentication.getName();
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy account: " + email));
        return account.getAccountId();
    }
}
