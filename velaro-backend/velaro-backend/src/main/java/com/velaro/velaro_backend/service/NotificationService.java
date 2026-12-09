package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {

    void createNotification(int accountId, String title, String message, String type);

    Page<NotificationResponseDTO> getNotifications(int accountId, Pageable pageable);

    Page<NotificationResponseDTO> getNotifications(int accountId, String category, Pageable pageable);

    long getUnreadCount(int accountId);

    void markAsRead(int notificationId, int accountId);

    void markAllAsRead(int accountId);

    void deleteNotification(int notificationId, int accountId);

    int deleteAllRead(int accountId);
}
