package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import com.velaro.velaro_backend.entity.Notification;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.notification.service.impl.NotificationDispatchServiceImpl;
import com.velaro.velaro_backend.repository.NotificationRepository;
import com.velaro.velaro_backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationDispatchService notificationDispatchService;

    @Override
    @Transactional
    public void createNotification(int accountId, String title, String message, String type) {
        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(accountId)
                .title(title)
                .message(message)
                .type(type)
                .category(inferCategoryFromType(type))
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(false)
                .build());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getNotifications(int accountId, Pageable pageable) {
        return getNotifications(accountId, null, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getNotifications(int accountId, String category, Pageable pageable) {
        if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category.trim())) {
            return notificationRepository
                    .findByAccount_AccountIdAndCategoryOrderByCreatedAtDesc(
                            accountId, category.trim().toUpperCase(), pageable)
                    .map(NotificationDispatchServiceImpl::toDTO);
        }
        return notificationRepository.findByAccount_AccountIdOrderByCreatedAtDesc(accountId, pageable)
                .map(NotificationDispatchServiceImpl::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(int accountId) {
        return notificationRepository.countByAccount_AccountIdAndIsReadFalse(accountId);
    }

    @Override
    @Transactional
    public void markAsRead(int notificationId, int accountId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Notification not found: " + notificationId));

        if (!notification.getAccount().getAccountId().equals(accountId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Bạn không có quyền truy cập thông báo này");
        }

        if (!Boolean.TRUE.equals(notification.getIsRead())) {
            notification.setIsRead(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        }
    }

    @Override
    @Transactional
    public void markAllAsRead(int accountId) {
        notificationRepository.markAllAsRead(accountId, LocalDateTime.now());
    }

    @Override
    @Transactional
    public void deleteNotification(int notificationId, int accountId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Notification not found: " + notificationId));
        if (!notification.getAccount().getAccountId().equals(accountId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xóa thông báo này");
        }
        notificationRepository.deleteByNotificationIdAndAccountId(notificationId, accountId);
    }

    @Override
    @Transactional
    public int deleteAllRead(int accountId) {
        return notificationRepository.deleteAllReadByAccountId(accountId);
    }

    private String inferCategoryFromType(String type) {
        if (type == null) {
            return NotificationCategory.SYSTEM.name();
        }
        return switch (type.toUpperCase()) {
            case "PAYMENT_SUCCESS", "PAYMENT_FAILED" -> NotificationCategory.PAYMENT.name();
            case "SHIPPING_UPDATE", "OUT_FOR_DELIVERY", "DELIVERED" -> NotificationCategory.SHIPPING.name();
            case "RETURN_REFUNDED" -> NotificationCategory.RETURN.name();
            case "SUPPORT_REQUEST", "SUPPORT_REPLY" -> NotificationCategory.SUPPORT.name();
            case "PROMOTION", "BIRTHDAY_VOUCHER", "CAMPAIGN_BROADCAST" -> NotificationCategory.PROMOTION.name();
            case "ORDER_SUCCESS", "ORDER_CONFIRMED", "ORDER_CANCELLED", "STAFF_NEW_ORDER" -> NotificationCategory.ORDER.name();
            default -> NotificationCategory.SYSTEM.name();
        };
    }
}
