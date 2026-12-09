package com.velaro.velaro_backend.notification.service;

import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;

import java.math.BigDecimal;

public interface NotificationDispatchService {

    void enqueue(NotificationRequestedEvent event);

    void notifyStaffAndManagersNewOrder(String orderCode, String customerName, BigDecimal totalAmount);
}
