package com.velaro.velaro_backend.notification.repository;

import com.velaro.velaro_backend.notification.entity.NotificationCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface NotificationCampaignRepository extends JpaRepository<NotificationCampaign, Integer> {

    Page<NotificationCampaign> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("""
            SELECT c FROM NotificationCampaign c
            WHERE c.status = 'RUNNING'
               OR (c.status = 'SCHEDULED' AND (c.scheduledAt IS NULL OR c.scheduledAt <= :now))
            ORDER BY CASE WHEN c.status = 'RUNNING' THEN 0 ELSE 1 END ASC,
                     c.createdAt ASC
            LIMIT 1
            """)
    Optional<NotificationCampaign> findNextDueCampaign(@Param("now") LocalDateTime now);
}
