package com.velaro.velaro_backend.notification;

import com.velaro.velaro_backend.VelaroBackendApplication;
import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.entity.Account;
import com.velaro.velaro_backend.notification.dto.NotificationPreferenceDto;
import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.notification.service.NotificationPreferenceService;
import com.velaro.velaro_backend.repository.AccountRepository;
import com.velaro.velaro_backend.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = VelaroBackendApplication.class)
@ActiveProfiles("test")
@Transactional
class NotificationDispatchServiceTest {

    @Autowired
    private NotificationDispatchService dispatchService;

    @Autowired
    private NotificationPreferenceService preferenceService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationDeliveryRepository deliveryRepository;

    private Account createTestAccount() {
        Account account = new Account();
        account.setFullName("Test Customer");
        account.setEmail("notif-" + UUID.randomUUID() + "@velaro.test");
        account.setPasswordHash("hashed");
        account.setRole("customer");
        account.setStatus("active");
        return accountRepository.save(account);
    }

    @Test
    void enqueueIsIdempotentOnDuplicateDedupKey() {
        Account account = createTestAccount();
        String dedupKey = "ORDER_PAID:VLR-TEST-" + UUID.randomUUID();

        NotificationRequestedEvent event = NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .recipientEmail(account.getEmail())
                .recipientName(account.getFullName())
                .title("Thanh toán thành công")
                .message("Đơn hàng đã thanh toán")
                .type(NotificationType.PAYMENT_SUCCESS)
                .category(NotificationCategory.PAYMENT.name())
                .actionUrl("/customer/orders/VLR-TEST-001")
                .dedupKey(dedupKey)
                .mandatory(true)
                .sendInApp(true)
                .sendEmail(true)
                .emailSubject("Xác nhận đơn hàng")
                .emailTemplateCode("DELIVERY_SUCCESS")
                .emailTemplateParams(Map.of("orderCode", "VLR-TEST-001"))
                .build();

        dispatchService.enqueue(event);
        // Simulate duplicate webhook call inside the same transaction
        dispatchService.enqueue(event);

        assertTrue(notificationRepository.findByDedupKey(dedupKey).isPresent());
        assertEquals(1L, notificationRepository.countByAccount_AccountIdAndIsReadFalse(account.getAccountId()));

        NotificationDelivery delivery = deliveryRepository.findByDedupKey(dedupKey + ":EMAIL").orElse(null);
        assertNotNull(delivery);
        assertEquals("PENDING", delivery.getStatus());
    }

    @Test
    void preferenceOptOutSkipsOptionalPromotionsButMandatoryBypasses() {
        Account account = createTestAccount();

        preferenceService.updatePreferences(account.getAccountId(), List.of(
                NotificationPreferenceDto.builder()
                        .category(NotificationCategory.PROMOTION.name())
                        .inAppEnabled(false)
                        .emailEnabled(false)
                        .build()
        ));

        String promoDedup = "PROMO-" + UUID.randomUUID();
        dispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .recipientEmail(account.getEmail())
                .title("Khuyến mãi")
                .message("Giảm giá")
                .type(NotificationType.PROMOTION)
                .category(NotificationCategory.PROMOTION.name())
                .dedupKey(promoDedup)
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(true)
                .emailTemplateCode("PROMO_CAMPAIGN")
                .emailTemplateParams(Map.of("title", "Sale", "message", "20%"))
                .build());

        assertTrue(notificationRepository.findByDedupKey(promoDedup).isEmpty());
        assertTrue(deliveryRepository.findByDedupKey(promoDedup + ":EMAIL").isEmpty());

        String mandatoryDedup = "ORDER-" + UUID.randomUUID();
        dispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .recipientEmail(account.getEmail())
                .title("Đơn hàng")
                .message("Cập nhật đơn hàng")
                .type(NotificationType.ORDER_SUCCESS)
                .category(NotificationCategory.ORDER.name())
                .dedupKey(mandatoryDedup)
                .mandatory(true)
                .sendInApp(true)
                .sendEmail(false)
                .build());

        assertTrue(notificationRepository.findByDedupKey(mandatoryDedup).isPresent());
    }

    @Test
    void allCategoriesAreOptOutEligibleAndOrderRespectsPerChannelPreferences() {
        Account account = createTestAccount();

        List<NotificationPreferenceDto> defaults = preferenceService.getPreferences(account.getAccountId());
        assertEquals(NotificationCategory.values().length, defaults.size());
        assertTrue(defaults.stream().allMatch(NotificationPreferenceDto::isOptOutEligible));

        preferenceService.updatePreferences(account.getAccountId(), List.of(
                NotificationPreferenceDto.builder()
                        .category(NotificationCategory.ORDER.name())
                        .inAppEnabled(true)
                        .emailEnabled(false)
                        .build()
        ));

        String orderDedup = "ORDER-PREF-" + UUID.randomUUID();
        dispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .recipientEmail(account.getEmail())
                .title("Đặt hàng thành công")
                .message("Đơn hàng đã được tạo")
                .type(NotificationType.ORDER_SUCCESS)
                .category(NotificationCategory.ORDER.name())
                .dedupKey(orderDedup)
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(true)
                .emailTemplateCode("ORDER_CONFIRMATION")
                .emailTemplateParams(Map.of("orderCode", "VLR-PREF-001"))
                .build());

        assertTrue(notificationRepository.findByDedupKey(orderDedup).isPresent());
        assertTrue(deliveryRepository.findByDedupKey(orderDedup + ":EMAIL").isEmpty());
    }
}
