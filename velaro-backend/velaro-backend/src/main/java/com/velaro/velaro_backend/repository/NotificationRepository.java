package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {

    Page<Notification> findByAccount_AccountIdOrderByCreatedAtDesc(int accountId, Pageable pageable);

    Page<Notification> findByAccount_AccountIdAndCategoryOrderByCreatedAtDesc(
            int accountId, String category, Pageable pageable);

    long countByAccount_AccountIdAndIsReadFalse(int accountId);

    Optional<Notification> findByDedupKey(String dedupKey);

    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true, n.readAt = :readAt WHERE n.account.accountId = :accountId AND (n.isRead = false OR n.isRead IS NULL)")
    int markAllAsRead(@Param("accountId") int accountId, @Param("readAt") LocalDateTime readAt);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.notificationId = :notificationId AND n.account.accountId = :accountId")
    int deleteByNotificationIdAndAccountId(@Param("notificationId") int notificationId, @Param("accountId") int accountId);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.account.accountId = :accountId AND n.isRead = true")
    int deleteAllReadByAccountId(@Param("accountId") int accountId);

    @Modifying
    @Query(value = """
            INSERT INTO "Notification" (
                "accountId", "title", "message", "type", "category",
                "actionUrl", "referenceType", "referenceId", "metadata",
                "dedupKey", "isMandatory", "isRead", "campaignId", "createdAt"
            ) VALUES (
                :accountId, :title, :message, :type, :category,
                :actionUrl, :referenceType, :referenceId, :metadata,
                :dedupKey, :isMandatory, FALSE, :campaignId, :createdAt
            )
            ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    int insertIgnoreDuplicate(
            @Param("accountId") int accountId,
            @Param("title") String title,
            @Param("message") String message,
            @Param("type") String type,
            @Param("category") String category,
            @Param("actionUrl") String actionUrl,
            @Param("referenceType") String referenceType,
            @Param("referenceId") String referenceId,
            @Param("metadata") String metadata,
            @Param("dedupKey") String dedupKey,
            @Param("isMandatory") boolean isMandatory,
            @Param("campaignId") Integer campaignId,
            @Param("createdAt") LocalDateTime createdAt);
}
