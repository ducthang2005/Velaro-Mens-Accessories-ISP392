package com.velaro.velaro_backend.notification.controller;

import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.dto.CampaignResponseDTO;
import com.velaro.velaro_backend.notification.dto.CreateCampaignRequest;
import com.velaro.velaro_backend.notification.service.NotificationCampaignService;
import com.velaro.velaro_backend.repository.AccountRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/notification-campaigns")
@RequiredArgsConstructor
public class AdminCampaignController {

    private final NotificationCampaignService campaignService;
    private final AccountRepository accountRepository;

    @PostMapping
    public ResponseEntity<CampaignResponseDTO> createCampaign(
            @Valid @RequestBody CreateCampaignRequest request,
            Authentication authentication) {
        int creatorId = getCurrentAccountId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(campaignService.createCampaign(request, creatorId));
    }

    @GetMapping
    public Page<CampaignResponseDTO> getCampaigns(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return campaignService.getCampaigns(PageRequest.of(page, size));
    }

    @PutMapping("/{id}/cancel")
    public CampaignResponseDTO cancelCampaign(@PathVariable("id") int campaignId) {
        return campaignService.cancelCampaign(campaignId);
    }

    private int getCurrentAccountId(Authentication authentication) {
        String email = authentication.getName();
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy account: " + email));
        return account.getAccountId();
    }
}
