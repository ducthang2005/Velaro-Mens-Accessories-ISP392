package com.velaro.velaro_backend.notification.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.response.NotificationResponseDTO;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.entity.Notification;
import com.velaro.velaro_backend.notification.dto.RealtimeEventPayload;
import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.entity.NotificationPreference;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.event.RealtimePushAfterCommitEvent;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.notification.repository.NotificationPreferenceRepository;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.NotificationRepository;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationDispatchServiceImpl implements NotificationDispatchService {

    private static final int DEFAULT_MAX_RETRIES = 4;

    private final NotificationRepository notificationRepository;
    private final NotificationDeliveryRepository deliveryRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final AccountRepository accountRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public void enqueue(NotificationRequestedEvent event) {
        if (event == null) {
            return;
        }

        String category = normalizeCategory(event.getCategory());
        boolean inAppAllowed = event.isSendInApp() && event.getAccountId() != null;
        boolean emailAllowed = event.isSendEmail()
                && event.getRecipientEmail() != null
                && !event.getRecipientEmail().isBlank();

        if (!event.isMandatory() && event.getAccountId() != null) {
            NotificationPreference pref = preferenceRepository
                    .findByAccountIdAndCategory(event.getAccountId(), category)
                    .orElse(null);
            if (pref != null) {
                inAppAllowed = inAppAllowed && Boolean.TRUE.equals(pref.getInAppEnabled());
                emailAllowed = emailAllowed && Boolean.TRUE.equals(pref.getEmailEnabled());
            }
        }

        LocalDateTime now = LocalDateTime.now();
        Integer savedNotificationId = null;
        NotificationResponseDTO savedDto = null;

        if (inAppAllowed) {
            String metadataJson = toJsonOrNull(event.getMetadata());
            if (event.getDedupKey() != null && !event.getDedupKey().isBlank()) {
                int inserted = notificationRepository.insertIgnoreDuplicate(
                        event.getAccountId(),
                        event.getTitle(),
                        event.getMessage(),
                        event.getType(),
                        category,
                        event.getActionUrl(),
                        event.getReferenceType(),
                        event.getReferenceId(),
                        metadataJson,
                        event.getDedupKey(),
                        event.isMandatory(),
                        event.getCampaignId(),
                        now);
                if (inserted > 0) {
                    Notification insertedEntity = notificationRepository.findByDedupKey(event.getDedupKey()).orElse(null);
                    if (insertedEntity != null) {
                        savedNotificationId = insertedEntity.getNotificationId();
                        savedDto = toDTO(insertedEntity);
                    }
                }
            } else {
                Account accountRef = accountRepository.getReferenceById(event.getAccountId());
                Notification n = new Notification();
                n.setAccount(accountRef);
                n.setTitle(event.getTitle());
                n.setMessage(event.getMessage());
                n.setType(event.getType());
                n.setCategory(category);
                n.setActionUrl(event.getActionUrl());
                n.setReferenceType(event.getReferenceType());
                n.setReferenceId(event.getReferenceId());
                n.setMetadata(metadataJson);
                n.setIsMandatory(event.isMandatory());
                n.setIsRead(false);
                n.setCampaignId(event.getCampaignId());
                n.setCreatedAt(now);
                Notification saved = notificationRepository.save(n);
                savedNotificationId = saved.getNotificationId();
                savedDto = toDTO(saved);
            }
        }

        if (emailAllowed) {
            String subject = (event.getEmailSubject() != null && !event.getEmailSubject().isBlank())
                    ? event.getEmailSubject()
                    : event.getTitle();
            String templateCode = (event.getEmailTemplateCode() != null && !event.getEmailTemplateCode().isBlank())
                    ? event.getEmailTemplateCode()
                    : "GENERIC";
            String paramsJson = toJsonOrEmptyObj(event.getEmailTemplateParams());
            String emailDedup = resolveEmailDedupKey(event);

            if (emailDedup != null) {
                deliveryRepository.insertIgnoreDuplicate(
                        savedNotificationId,
                        event.getAccountId(),
                        event.getRecipientEmail().trim(),
                        event.getRecipientName(),
                        event.getReplyToEmail(),
                        subject,
                        templateCode,
                        paramsJson,
                        emailDedup,
                        DEFAULT_MAX_RETRIES,
                        now);
            } else {
                NotificationDelivery delivery = new NotificationDelivery();
                delivery.setNotificationId(savedNotificationId);
                delivery.setAccountId(event.getAccountId());
                delivery.setChannel("EMAIL");
                delivery.setRecipientEmail(event.getRecipientEmail().trim());
                delivery.setRecipientName(event.getRecipientName());
                delivery.setReplyToEmail(event.getReplyToEmail());
                delivery.setSubject(subject);
                delivery.setTemplateCode(templateCode);
                delivery.setTemplateParams(paramsJson);
                delivery.setStatus("PENDING");
                delivery.setRetryCount(0);
                delivery.setMaxRetries(DEFAULT_MAX_RETRIES);
                delivery.setIsRetryable(true);
                delivery.setNextRetryAt(now);
                delivery.setCreatedAt(now);
                delivery.setUpdatedAt(now);
                deliveryRepository.save(delivery);
            }
        }

        boolean hasExtraRealtime = event.getRealtimeEventName() != null && !event.getRealtimeEventName().isBlank();
        if (savedDto != null || hasExtraRealtime) {
            RealtimeEventPayload realtimePayload = RealtimeEventPayload.builder()
                    .accountId(event.getAccountId())
                    .targetRoles(event.getRealtimeTargetRoles())
                    .eventName(event.getRealtimeEventName())
                    .notification(savedDto)
                    .data(event.getRealtimeData())
                    .build();
            eventPublisher.publishEvent(new RealtimePushAfterCommitEvent(realtimePayload));
        }
    }

    @Override
    @Transactional
    public void notifyStaffAndManagersNewOrder(String orderCode, String customerName, BigDecimal totalAmount) {
        List<Account> staffAccounts = accountRepository.findByRoleIn(List.of("staff", "manager", "admin"));
        String formattedTotal = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"))
                .format(totalAmount != null ? totalAmount : BigDecimal.ZERO);

        String displayCustomer = (customerName != null && !customerName.isBlank()) ? customerName : "Khách hàng";
        String title = "Đơn hàng mới #" + orderCode;
        String message = displayCustomer + " vừa đặt đơn hàng " + orderCode + " (" + formattedTotal + ").";

        for (Account staff : staffAccounts) {
            if (!"active".equalsIgnoreCase(staff.getStatus())) {
                continue;
            }
            String role = staff.getRole() != null ? staff.getRole().toLowerCase() : "staff";
            String actionUrl = "staff".equals(role) ? "/staff/orders" : "/manager/orders";

            enqueue(NotificationRequestedEvent.builder()
                    .accountId(staff.getAccountId())
                    .title(title)
                    .message(message)
                    .type(NotificationType.STAFF_NEW_ORDER)
                    .category(NotificationCategory.ORDER.name())
                    .actionUrl(actionUrl)
                    .referenceType("ORDER")
                    .referenceId(orderCode)
                    .dedupKey("STAFF_NEW_ORDER:" + orderCode + ":ACC:" + staff.getAccountId())
                    .mandatory(true)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());
        }

        // Also broadcast lightweight staff_new_order SSE event to connected STAFF/MANAGER/ADMIN sessions
        eventPublisher.publishEvent(new RealtimePushAfterCommitEvent(RealtimeEventPayload.builder()
                .targetRoles(Set.of("STAFF", "MANAGER", "ADMIN"))
                .eventName("staff_new_order")
                .data(Map.of(
                        "orderCode", orderCode,
                        "customerName", displayCustomer,
                        "totalAmount", totalAmount != null ? totalAmount : BigDecimal.ZERO,
                        "title", title,
                        "message", message))
                .build()));
    }

    private String resolveEmailDedupKey(NotificationRequestedEvent event) {
        if (event.getEmailDedupKey() != null && !event.getEmailDedupKey().isBlank()) {
            return event.getEmailDedupKey();
        }
        if (event.getDedupKey() != null && !event.getDedupKey().isBlank()) {
            return event.getDedupKey() + ":EMAIL";
        }
        return null;
    }

    private String normalizeCategory(String category) {
        if (category == null || category.isBlank()) {
            return NotificationCategory.SYSTEM.name();
        }
        try {
            return NotificationCategory.valueOf(category.trim().toUpperCase()).name();
        } catch (IllegalArgumentException e) {
            return NotificationCategory.SYSTEM.name();
        }
    }

    private String toJsonOrNull(Map<String, Object> map) {
        if (map == null || map.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            return null;
        }
    }

    private String toJsonOrEmptyObj(Map<String, Object> map) {
        if (map == null || map.isEmpty()) {
            return "{}";
        }
        try {
            return objectMapper.writeValueAsString(map);
        } catch (Exception e) {
            return "{}";
        }
    }

    public static NotificationResponseDTO toDTO(Notification n) {
        return NotificationResponseDTO.builder()
                .notificationId(n.getNotificationId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .category(n.getCategory())
                .actionUrl(n.getActionUrl())
                .referenceType(n.getReferenceType())
                .referenceId(n.getReferenceId())
                .metadata(n.getMetadata())
                .isRead(Boolean.TRUE.equals(n.getIsRead()))
                .readAt(n.getReadAt())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
