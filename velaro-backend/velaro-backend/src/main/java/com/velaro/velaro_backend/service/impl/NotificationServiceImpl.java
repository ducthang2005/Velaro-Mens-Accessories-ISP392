package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Notification;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.NotificationRepository;
import com.velaro.velaro_backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public void createNotification(int accountId, String title, String message, String type) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found: " + accountId));

        Notification notification = new Notification();
        notification.setAccount(account);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());

        notificationRepository.save(notification);
    }

    @Override
    public Page<NotificationResponseDTO> getNotifications(int accountId, Pageable pageable) {
        return notificationRepository.findByAccount_AccountIdOrderByCreatedAtDesc(accountId, pageable)
                .map(this::toDTO);
    }

    @Override
    public long getUnreadCount(int accountId) {
        return notificationRepository.countByAccount_AccountIdAndIsReadFalse(accountId);
    }

    @Override
    @Transactional
    public void markAsRead(int notificationId, int accountId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + notificationId));

        if (notification.getAccount().getAccountId() != accountId) {
            throw new RuntimeException("Bạn không có quyền truy cập thông báo này");
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(int accountId) {
        notificationRepository.markAllAsRead(accountId);
    }

    private NotificationResponseDTO toDTO(Notification n) {
        return NotificationResponseDTO.builder()
                .notificationId(n.getNotificationId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .isRead(Boolean.TRUE.equals(n.getIsRead()))
                .createdAt(n.getCreatedAt())
                .build();
    }
}