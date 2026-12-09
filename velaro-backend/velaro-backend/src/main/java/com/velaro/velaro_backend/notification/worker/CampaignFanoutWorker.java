package com.velaro.velaro_backend.notification.worker;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.notification.campaign-worker.enabled", havingValue = "true", matchIfMissing = true)
public class CampaignFanoutWorker {

    private final CampaignFanoutBatchService batchService;

    @Value("${app.notification.campaign-worker.batch-size:200}")
    private int batchSize;

    @Scheduled(fixedDelayString = "${app.notification.campaign-worker.fixed-delay-ms:10000}")
    public void processDueCampaigns() {
        try {
            batchService.processOneBatch(batchSize);
        } catch (Exception ex) {
            log.error("Error processing notification campaign fanout: {}", ex.getMessage(), ex);
        }
    }
}
