package com.velaro.velaro_backend.repository;

import com.velaro.velaro_backend.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {

    Page<Notification> findByAccount_AccountIdOrderByCreatedAtDesc(int accountId, Pageable pageable);

    long countByAccount_AccountIdAndIsReadFalse(int accountId);

    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.account.accountId = :accountId AND n.isRead = false")
    int markAllAsRead(@Param("accountId") int accountId);
}
