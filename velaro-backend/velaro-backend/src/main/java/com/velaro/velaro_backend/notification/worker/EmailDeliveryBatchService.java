package com.velaro.velaro_backend.notification.worker;

import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmailDeliveryBatchService {

    private static final long[] BACKOFF_SECONDS = {30L, 120L, 600L, 1800L};

    private final NotificationDeliveryRepository deliveryRepository;

    @Transactional
    public List<NotificationDelivery> claimNextBatch(int batchSize, int stuckTimeoutMinutes) {
        LocalDateTime now = LocalDateTime.now();
        deliveryRepository.recoverStuckDeliveries(now.minusMinutes(stuckTimeoutMinutes), now);

        List<NotificationDelivery> claimed = deliveryRepository.findNextBatchForUpdate(now, batchSize);
        if (claimed.isEmpty()) {
            return claimed;
        }
        for (NotificationDelivery delivery : claimed) {
            delivery.setStatus("PROCESSING");
            delivery.setLockedAt(now);
            delivery.setUpdatedAt(now);
        }
        return deliveryRepository.saveAll(claimed);
    }

    @Transactional
    public void markSent(Long deliveryId, String providerMessageId) {
        deliveryRepository.findById(deliveryId).ifPresent(delivery -> {
            LocalDateTime now = LocalDateTime.now();
            delivery.setStatus("SENT");
            delivery.setProviderMessageId(providerMessageId);
            delivery.setLockedAt(null);
            delivery.setLastError(null);
            delivery.setSentAt(now);
            delivery.setUpdatedAt(now);
            deliveryRepository.save(delivery);
        });
    }

    @Transactional
    public boolean markFailedOrDead(Long deliveryId, String errorMessage, boolean retryable) {
        return deliveryRepository.findById(deliveryId).map(delivery -> {
            LocalDateTime now = LocalDateTime.now();
            int nextRetryCount = (delivery.getRetryCount() != null ? delivery.getRetryCount() : 0) + 1;
            int maxRetries = delivery.getMaxRetries() != null ? delivery.getMaxRetries() : 4;

            delivery.setRetryCount(nextRetryCount);
            delivery.setLockedAt(null);
            delivery.setLastError(truncate(errorMessage, 2000));
            delivery.setUpdatedAt(now);

            boolean becameDead = !retryable || nextRetryCount > maxRetries;
            if (becameDead) {
                delivery.setStatus("DEAD");
                delivery.setIsRetryable(false);
            } else {
                long delaySec = BACKOFF_SECONDS[Math.min(nextRetryCount - 1, BACKOFF_SECONDS.length - 1)];
                delivery.setStatus("FAILED");
                delivery.setIsRetryable(true);
                delivery.setNextRetryAt(now.plusSeconds(delaySec));
            }
            deliveryRepository.save(delivery);
            return becameDead;
        }).orElse(false);
    }

    @Transactional
    public int purgeOldDeliveries(int retentionDays) {
        LocalDateTime now = LocalDateTime.now();
        return deliveryRepository.deleteOldCompleted(
                now.minusDays(retentionDays),
                now.minusDays(retentionDays * 2L));
    }

    private String truncate(String val, int maxLen) {
        if (val == null) return null;
        return val.length() <= maxLen ? val : val.substring(0, maxLen);
    }
}
