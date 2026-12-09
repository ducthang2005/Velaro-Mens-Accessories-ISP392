package com.velaro.velaro_backend.notification.event;

import com.velaro.velaro_backend.notification.realtime.RealtimeEventPublisher;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final NotificationDispatchService notificationDispatchService;
    private final RealtimeEventPublisher realtimeEventPublisher;

    @EventListener
    public void onNotificationRequested(NotificationRequestedEvent event) {
        notificationDispatchService.enqueue(event);
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onRealtimePushAfterCommit(RealtimePushAfterCommitEvent event) {
        if (event != null && event.getPayload() != null) {
            realtimeEventPublisher.publish(event.getPayload());
        }
    }
}
