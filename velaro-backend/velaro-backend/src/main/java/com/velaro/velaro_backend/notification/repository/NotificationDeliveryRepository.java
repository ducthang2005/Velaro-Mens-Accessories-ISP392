package com.velaro.velaro_backend.notification.repository;

import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface NotificationDeliveryRepository extends JpaRepository<NotificationDelivery, Long> {

    Optional<NotificationDelivery> findByDedupKey(String dedupKey);

    @Modifying
    @Query(value = """
            INSERT INTO "NotificationDelivery" (
                "notificationId", "accountId", "channel", "recipientEmail", "recipientName",
                "replyToEmail", "subject", "templateCode", "templateParams", "dedupKey",
                "status", "retryCount", "maxRetries", "isRetryable", "nextRetryAt",
                "createdAt", "updatedAt"
            ) VALUES (
                :notificationId, :accountId, 'EMAIL', :recipientEmail, :recipientName,
                :replyToEmail, :subject, :templateCode, :templateParams, :dedupKey,
                'PENDING', 0, :maxRetries, TRUE, :now,
                :now, :now
            )
            ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    int insertIgnoreDuplicate(
            @Param("notificationId") Integer notificationId,
            @Param("accountId") Integer accountId,
            @Param("recipientEmail") String recipientEmail,
            @Param("recipientName") String recipientName,
            @Param("replyToEmail") String replyToEmail,
            @Param("subject") String subject,
            @Param("templateCode") String templateCode,
            @Param("templateParams") String templateParams,
            @Param("dedupKey") String dedupKey,
            @Param("maxRetries") int maxRetries,
            @Param("now") LocalDateTime now);

    @Query(value = """
            SELECT * FROM "NotificationDelivery"
            WHERE "status" IN ('PENDING', 'FAILED')
              AND "isRetryable" = TRUE
              AND "nextRetryAt" <= :now
            ORDER BY CASE WHEN "templateCode" LIKE 'PROMO%' THEN 1 ELSE 0 END ASC,
                     "nextRetryAt" ASC,
                     "deliveryId" ASC
            LIMIT :limit
            FOR UPDATE SKIP LOCKED
            """, nativeQuery = true)
    List<NotificationDelivery> findNextBatchForUpdate(
            @Param("now") LocalDateTime now,
            @Param("limit") int limit);

    @Modifying
    @Query("""
            UPDATE NotificationDelivery d
            SET d.status = 'FAILED',
                d.lockedAt = NULL,
                d.lastError = 'Recovered after worker timeout',
                d.nextRetryAt = :now,
                d.updatedAt = :now
            WHERE d.status = 'PROCESSING'
              AND d.lockedAt < :threshold
            """)
    int recoverStuckDeliveries(
            @Param("threshold") LocalDateTime threshold,
            @Param("now") LocalDateTime now);

    @Modifying
    @Query("""
            DELETE FROM NotificationDelivery d
            WHERE (d.status = 'SENT' AND d.sentAt < :sentBefore)
               OR (d.status = 'DEAD' AND d.updatedAt < :deadBefore)
            """)
    int deleteOldCompleted(
            @Param("sentBefore") LocalDateTime sentBefore,
            @Param("deadBefore") LocalDateTime deadBefore);

    long countByStatus(String status);

    List<NotificationDelivery> findTop100ByOrderByCreatedAtDesc();

    List<NotificationDelivery> findTop100ByStatusOrderByCreatedAtDesc(String status);
}
