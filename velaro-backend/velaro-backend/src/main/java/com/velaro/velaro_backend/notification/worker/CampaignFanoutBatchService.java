package com.velaro.velaro_backend.notification.worker;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.entity.NotificationCampaign;
import com.velaro.velaro_backend.notification.entity.NotificationPreference;
import com.velaro.velaro_backend.notification.enums.CampaignStatus;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.repository.NotificationCampaignRepository;
import com.velaro.velaro_backend.notification.repository.NotificationPreferenceRepository;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CampaignFanoutBatchService {

    private final NotificationCampaignRepository campaignRepository;
    private final AccountRepository accountRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final NotificationDispatchService notificationDispatchService;

    @Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    @Transactional
    public boolean processOneBatch(int batchSize) {
        LocalDateTime now = LocalDateTime.now();
        NotificationCampaign campaign = campaignRepository.findNextDueCampaign(now).orElse(null);
        if (campaign == null) {
            return false;
        }

        if (CampaignStatus.SCHEDULED.name().equals(campaign.getStatus())) {
            campaign.setStatus(CampaignStatus.RUNNING.name());
            if (campaign.getStartedAt() == null) {
                campaign.setStartedAt(now);
            }
        }

        int lastId = campaign.getLastProcessedAccountId() != null ? campaign.getLastProcessedAccountId() : 0;
        List<Account> batch = accountRepository.findNextCampaignBatch(
                lastId, campaign.getTargetRole(), PageRequest.of(0, batchSize));

        if (batch.isEmpty()) {
            campaign.setStatus(CampaignStatus.COMPLETED.name());
            campaign.setCompletedAt(now);
            campaign.setUpdatedAt(now);
            campaignRepository.save(campaign);
            return false;
        }

        List<Integer> accountIds = batch.stream().map(Account::getAccountId).toList();
        Map<Integer, NotificationPreference> prefByAccount = preferenceRepository
                .findByAccountIdInAndCategory(accountIds, NotificationCategory.PROMOTION.name())
                .stream()
                .collect(Collectors.toMap(NotificationPreference::getAccountId, Function.identity(), (a, b) -> a));

        int processedInBatch = 0;
        int maxAccountId = lastId;
        String actionUrl = (campaign.getActionUrl() != null && !campaign.getActionUrl().isBlank())
                ? campaign.getActionUrl()
                : "/products";

        for (Account account : batch) {
            maxAccountId = Math.max(maxAccountId, account.getAccountId());
            NotificationPreference pref = prefByAccount.get(account.getAccountId());

            boolean allowInApp = Boolean.TRUE.equals(campaign.getSendInApp())
                    && (pref == null || Boolean.TRUE.equals(pref.getInAppEnabled()));
            boolean allowEmail = Boolean.TRUE.equals(campaign.getSendEmail())
                    && (pref == null || Boolean.TRUE.equals(pref.getEmailEnabled()));

            if (!allowInApp && !allowEmail) {
                continue;
            }

            String dedupKey = "CAMPAIGN:" + campaign.getCampaignId() + ":ACC:" + account.getAccountId();
            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(account.getAccountId())
                    .recipientEmail(account.getEmail())
                    .recipientName(account.getFullName())
                    .title(campaign.getTitle())
                    .message(campaign.getMessage())
                    .type(NotificationType.CAMPAIGN_BROADCAST)
                    .category(NotificationCategory.PROMOTION.name())
                    .actionUrl(actionUrl)
                    .referenceType("CAMPAIGN")
                    .referenceId(String.valueOf(campaign.getCampaignId()))
                    .dedupKey(dedupKey)
                    .campaignId(campaign.getCampaignId())
                    .mandatory(true) // preference already evaluated from preloaded batch map
                    .sendInApp(allowInApp)
                    .sendEmail(allowEmail)
                    .emailSubject("[Velaro] " + campaign.getTitle())
                    .emailTemplateCode("PROMO_CAMPAIGN")
                    .emailTemplateParams(Map.of(
                            "title", campaign.getTitle(),
                            "message", campaign.getMessage(),
                            "customerName", account.getFullName() != null ? account.getFullName() : "Quý khách",
                            "actionUrl", actionUrl,
                            "frontendUrl", frontendUrl))
                    .build());
            processedInBatch++;
        }

        campaign.setLastProcessedAccountId(maxAccountId);
        campaign.setSentCount((campaign.getSentCount() != null ? campaign.getSentCount() : 0) + processedInBatch);
        campaign.setUpdatedAt(now);

        if (batch.size() < batchSize) {
            campaign.setStatus(CampaignStatus.COMPLETED.name());
            campaign.setCompletedAt(now);
        }

        campaignRepository.save(campaign);
        return batch.size() == batchSize;
    }
}
