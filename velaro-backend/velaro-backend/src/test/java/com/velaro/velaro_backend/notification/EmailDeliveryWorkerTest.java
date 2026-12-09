package com.velaro.velaro_backend.notification;

import com.velaro.velaro_backend.notification.entity.NotificationDelivery;
import com.velaro.velaro_backend.notification.repository.NotificationDeliveryRepository;
import com.velaro.velaro_backend.notification.service.BrevoDeliveryException;
import com.velaro.velaro_backend.notification.service.BrevoEmailClient;
import com.velaro.velaro_backend.notification.service.BrevoSendResult;
import com.velaro.velaro_backend.notification.template.NotificationEmailTemplateRenderer;
import com.velaro.velaro_backend.notification.worker.EmailDeliveryBatchService;
import com.velaro.velaro_backend.notification.worker.EmailDeliveryWorker;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailDeliveryWorkerTest {

    @Mock
    private NotificationDeliveryRepository deliveryRepository;

    @Mock
    private BrevoEmailClient brevoEmailClient;

    @Mock
    private NotificationEmailTemplateRenderer templateRenderer;

    private EmailDeliveryBatchService batchService;

    @BeforeEach
    void setUp() {
        batchService = new EmailDeliveryBatchService(deliveryRepository);
    }

    @Test
    void markFailedSchedulesRetryWithBackoffAndEventuallyDead() {
        NotificationDelivery delivery = new NotificationDelivery();
        delivery.setDeliveryId(1L);
        delivery.setStatus("PROCESSING");
        delivery.setRetryCount(0);
        delivery.setMaxRetries(4);
        delivery.setNextRetryAt(LocalDateTime.now());

        when(deliveryRepository.findById(1L)).thenReturn(Optional.of(delivery));
        when(deliveryRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        batchService.markFailedOrDead(1L, "503 Service Unavailable", true);
        assertEquals("FAILED", delivery.getStatus());
        assertEquals(1, delivery.getRetryCount());
        assertTrue(delivery.getIsRetryable());
        assertTrue(delivery.getNextRetryAt().isAfter(LocalDateTime.now().plusSeconds(20)));

        // Non-retryable 400 transitions directly to DEAD
        batchService.markFailedOrDead(1L, "400 Bad Request", false);
        assertEquals("DEAD", delivery.getStatus());
        assertFalse(delivery.getIsRetryable());
    }

    @Test
    void workerProcessesBatchAndUpdatesStatus() {
        EmailDeliveryBatchService mockBatchService = mock(EmailDeliveryBatchService.class);
        EmailDeliveryWorker worker = new EmailDeliveryWorker(mockBatchService, brevoEmailClient, templateRenderer);

        NotificationDelivery d1 = new NotificationDelivery();
        d1.setDeliveryId(10L);
        d1.setRecipientEmail("a@velaro.vn");
        d1.setSubject("Sub 1");
        d1.setTemplateCode("DELIVERY_SUCCESS");
        d1.setTemplateParams("{}");

        NotificationDelivery d2 = new NotificationDelivery();
        d2.setDeliveryId(11L);
        d2.setRecipientEmail("b@velaro.vn");
        d2.setSubject("Sub 2");
        d2.setTemplateCode("DELIVERY_SUCCESS");
        d2.setTemplateParams("{}");

        when(mockBatchService.claimNextBatch(anyInt(), anyInt())).thenReturn(List.of(d1, d2));
        when(templateRenderer.render(anyString(), anyString())).thenReturn("<html/>");
        when(brevoEmailClient.sendEmail(eq("a@velaro.vn"), any(), any(), any(), any()))
                .thenReturn(new BrevoSendResult("msg-123"));
        when(brevoEmailClient.sendEmail(eq("b@velaro.vn"), any(), any(), any(), any()))
                .thenThrow(new BrevoDeliveryException("429 Too Many Requests", true));

        worker.processPendingEmails();

        verify(mockBatchService).markSent(10L, "msg-123");
        verify(mockBatchService).markFailedOrDead(eq(11L), contains("429"), eq(true));
    }
}
