package com.velaro.velaro_backend.notification.worker;

import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.service.BrevoDeliveryException;
import com.velaro.velaro_backend.notification.service.BrevoEmailClient;
import com.velaro.velaro_backend.notification.service.BrevoSendResult;
import com.velaro.velaro_backend.notification.template.NotificationEmailTemplateRenderer;
import com.velaro.velaro_backend.service.SystemAlertService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@ConditionalOnProperty(name = "app.notification.email-worker.enabled", havingValue = "true", matchIfMissing = true)
public class EmailDeliveryWorker {

    private final EmailDeliveryBatchService batchService;
    private final BrevoEmailClient brevoEmailClient;
    private final NotificationEmailTemplateRenderer templateRenderer;
    private final SystemAlertService systemAlertService;

    public EmailDeliveryWorker(
            EmailDeliveryBatchService batchService,
            BrevoEmailClient brevoEmailClient,
            NotificationEmailTemplateRenderer templateRenderer) {
        this(batchService, brevoEmailClient, templateRenderer, (SystemAlertService) null);
    }

    @Autowired
    public EmailDeliveryWorker(
            EmailDeliveryBatchService batchService,
            BrevoEmailClient brevoEmailClient,
            NotificationEmailTemplateRenderer templateRenderer,
            ObjectProvider<SystemAlertService> systemAlertServiceProvider) {
        this(batchService, brevoEmailClient, templateRenderer, systemAlertServiceProvider.getIfAvailable());
    }

    public EmailDeliveryWorker(
            EmailDeliveryBatchService batchService,
            BrevoEmailClient brevoEmailClient,
            NotificationEmailTemplateRenderer templateRenderer,
            SystemAlertService systemAlertService) {
        this.batchService = batchService;
        this.brevoEmailClient = brevoEmailClient;
        this.templateRenderer = templateRenderer;
        this.systemAlertService = systemAlertService;
    }

    @Value("${app.notification.email-worker.batch-size:8}")
    private int batchSize;

    @Value("${app.notification.email-worker.stuck-timeout-minutes:5}")
    private int stuckTimeoutMinutes;

    @Value("${app.notification.email-worker.retention-days:30}")
    private int retentionDays;

    @Scheduled(fixedDelayString = "${app.notification.email-worker.fixed-delay-ms:5000}")
    public void processPendingEmails() {
        List<NotificationDelivery> batch = batchService.claimNextBatch(batchSize, stuckTimeoutMinutes);
        if (batch.isEmpty()) {
            return;
        }

        // Execute Brevo HTTPS calls strictly OUTSIDE any database transaction
        for (NotificationDelivery delivery : batch) {
            try {
                String htmlContent = templateRenderer.render(
                        delivery.getTemplateCode(), delivery.getTemplateParams());
                BrevoSendResult result = brevoEmailClient.sendEmail(
                        delivery.getRecipientEmail(),
                        delivery.getRecipientName(),
                        delivery.getSubject(),
                        htmlContent,
                        delivery.getReplyToEmail());
                batchService.markSent(delivery.getDeliveryId(), result != null ? result.messageId() : null);
            } catch (BrevoDeliveryException ex) {
                log.warn("Email delivery failed id={} retryable={}: {}",
                        delivery.getDeliveryId(), ex.isRetryable(), ex.getMessage());
                boolean becameDead = batchService.markFailedOrDead(
                        delivery.getDeliveryId(), ex.getMessage(), ex.isRetryable());
                if (becameDead && systemAlertService != null) {
                    systemAlertService.alertEmailDead(
                            delivery.getDeliveryId(),
                            delivery.getRecipientEmail(),
                            delivery.getSubject(),
                            ex.getMessage());
                }
            } catch (Exception ex) {
                log.error("Unexpected email delivery failure id={}: {}", delivery.getDeliveryId(), ex.getMessage());
                boolean becameDead = batchService.markFailedOrDead(
                        delivery.getDeliveryId(), ex.getMessage(), true);
                if (becameDead && systemAlertService != null) {
                    systemAlertService.alertEmailDead(
                            delivery.getDeliveryId(),
                            delivery.getRecipientEmail(),
                            delivery.getSubject(),
                            ex.getMessage());
                }
            }
        }
    }

    @Scheduled(cron = "0 0 3 * * *")
    public void cleanupOldDeliveries() {
        int deleted = batchService.purgeOldDeliveries(retentionDays);
        if (deleted > 0) {
            log.info("Cleaned up {} old NotificationDelivery records", deleted);
        }
    }
}
