package com.velaro.velaro_backend.notification.service.impl;

import com.velaro.velaro_backend.notification.dto.CampaignResponseDTO;
import com.velaro.velaro_backend.notification.dto.CreateCampaignRequest;
import com.velaro.velaro_backend.notification.entity.NotificationCampaign;
import com.velaro.velaro_backend.notification.enums.CampaignStatus;
import com.velaro.velaro_backend.notification.repository.NotificationCampaignRepository;
import com.velaro.velaro_backend.notification.service.NotificationCampaignService;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class NotificationCampaignServiceImpl implements NotificationCampaignService {

    private static final Set<String> ALLOWED_ROLES = Set.of("ALL", "CUSTOMER", "STAFF", "MANAGER", "ADMIN");

    private final NotificationCampaignRepository campaignRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public CampaignResponseDTO createCampaign(CreateCampaignRequest request, int creatorAccountId) {
        String targetRole = request.getTargetRole() != null
                ? request.getTargetRole().trim().toUpperCase()
                : "CUSTOMER";
        if (!ALLOWED_ROLES.contains(targetRole)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target role không hợp lệ: " + targetRole);
        }

        boolean sendInApp = !Boolean.FALSE.equals(request.getSendInApp());
        boolean sendEmail = Boolean.TRUE.equals(request.getSendEmail());
        if (!sendInApp && !sendEmail) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phải chọn ít nhất một kênh gửi (In-App hoặc Email)");
        }

        LocalDateTime now = LocalDateTime.now();
        int totalTargets = (int) accountRepository.countActiveCampaignTargets(targetRole);

        NotificationCampaign campaign = new NotificationCampaign();
        campaign.setTitle(request.getTitle().trim());
        campaign.setMessage(request.getMessage().trim());
        campaign.setActionUrl(request.getActionUrl() != null && !request.getActionUrl().isBlank()
                ? request.getActionUrl().trim()
                : "/products");
        campaign.setTargetRole(targetRole);
        campaign.setSendInApp(sendInApp);
        campaign.setSendEmail(sendEmail);
        campaign.setTemplateCode("PROMO_CAMPAIGN");
        campaign.setTemplateParams("{}");
        campaign.setStatus(CampaignStatus.SCHEDULED.name());
        campaign.setLastProcessedAccountId(0);
        campaign.setTotalTargets(totalTargets);
        campaign.setSentCount(0);
        campaign.setCreatedBy(creatorAccountId);
        campaign.setScheduledAt(request.getScheduledAt() != null ? request.getScheduledAt() : now);
        campaign.setCreatedAt(now);
        campaign.setUpdatedAt(now);

        NotificationCampaign saved = campaignRepository.save(campaign);
        return toDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CampaignResponseDTO> getCampaigns(Pageable pageable) {
        return campaignRepository.findAllByOrderByCreatedAtDesc(pageable).map(this::toDTO);
    }

    @Override
    @Transactional
    public CampaignResponseDTO cancelCampaign(int campaignId) {
        NotificationCampaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Campaign not found: " + campaignId));

        if (CampaignStatus.COMPLETED.name().equals(campaign.getStatus())
                || CampaignStatus.CANCELLED.name().equals(campaign.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không thể hủy chiến dịch ở trạng thái " + campaign.getStatus());
        }

        campaign.setStatus(CampaignStatus.CANCELLED.name());
        campaign.setUpdatedAt(LocalDateTime.now());
        return toDTO(campaignRepository.save(campaign));
    }

    private CampaignResponseDTO toDTO(NotificationCampaign c) {
        return CampaignResponseDTO.builder()
                .campaignId(c.getCampaignId())
                .title(c.getTitle())
                .message(c.getMessage())
                .actionUrl(c.getActionUrl())
                .targetRole(c.getTargetRole())
                .sendInApp(Boolean.TRUE.equals(c.getSendInApp()))
                .sendEmail(Boolean.TRUE.equals(c.getSendEmail()))
                .status(c.getStatus())
                .totalTargets(c.getTotalTargets() != null ? c.getTotalTargets() : 0)
                .sentCount(c.getSentCount() != null ? c.getSentCount() : 0)
                .scheduledAt(c.getScheduledAt())
                .startedAt(c.getStartedAt())
                .completedAt(c.getCompletedAt())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
