package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.OrderStatusHistoryDto;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.OrderStatusHistoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderStatusHistoryServiceTest {

    @Mock
    private OrderStatusHistoryRepository repository;

    @InjectMocks
    private OrderStatusHistoryService service;

    @Test
    void record_savesNormalizedEntry() {
        Order order = new Order();
        order.setOrderId(10);

        service.record(order, "PENDING", "PAID", "PAYMENT_GATEWAY", "Paid via SePay");

        ArgumentCaptor<OrderStatusHistory> captor = ArgumentCaptor.forClass(OrderStatusHistory.class);
        verify(repository).save(captor.capture());

        OrderStatusHistory saved = captor.getValue();
        assertEquals(order, saved.getOrder());
        assertEquals("pending", saved.getFromStatus());
        assertEquals("paid", saved.getToStatus());
        assertEquals("PAYMENT_GATEWAY", saved.getChangedBy());
        assertEquals("Paid via SePay", saved.getNote());
        assertNotNull(saved.getCreatedAt());
    }

    @Test
    void getTimelineForOrder_returnsRecordedHistoryWhenCreationPresent() {
        Order order = new Order();
        order.setOrderId(11);
        order.setOrderStatus("shipping");

        OrderStatusHistory row1 = new OrderStatusHistory();
        row1.setHistoryId(1);
        row1.setOrder(order);
        row1.setFromStatus(null);
        row1.setToStatus("pending");
        row1.setChangedBy("CUSTOMER");
        row1.setCreatedAt(LocalDateTime.of(2026, 12, 1, 10, 0));

        OrderStatusHistory row2 = new OrderStatusHistory();
        row2.setHistoryId(2);
        row2.setOrder(order);
        row2.setFromStatus("pending");
        row2.setToStatus("shipping");
        row2.setChangedBy("STAFF");
        row2.setCreatedAt(LocalDateTime.of(2026, 12, 1, 12, 0));

        when(repository.findByOrderOrderIdOrderByCreatedAtAscHistoryIdAsc(11)).thenReturn(List.of(row1, row2));

        List<OrderStatusHistoryDto> timeline = service.getTimelineForOrder(order, List.of(), null, List.of());

        assertEquals(2, timeline.size());
        assertEquals("pending", timeline.get(0).getToStatus());
        assertEquals("shipping", timeline.get(1).getToStatus());
    }

    @Test
    void getTimelineForOrder_synthesizesLegacyFallbackForPreV6Order() {
        Order order = new Order();
        order.setOrderId(12);
        order.setOrderStatus("delivered");
        order.setCreatedAt(LocalDateTime.of(2026, 11, 10, 9, 0));
        order.setUpdatedAt(LocalDateTime.of(2026, 11, 12, 16, 0));

        PaymentMethod method = new PaymentMethod();
        method.setMethodName("VNPAY");
        Payment payment = new Payment();
        payment.setPaymentMethod(method);
        payment.setPaymentStatus("completed");
        payment.setPaidAt(LocalDateTime.of(2026, 11, 10, 9, 2));

        Shipment shipment = new Shipment();
        shipment.setTrackingCode("GHN-999");
        shipment.setShippedAt(LocalDateTime.of(2026, 11, 11, 10, 30));
        shipment.setDeliveredAt(LocalDateTime.of(2026, 11, 12, 16, 0));

        when(repository.findByOrderOrderIdOrderByCreatedAtAscHistoryIdAsc(12)).thenReturn(List.of());

        List<OrderStatusHistoryDto> timeline = service.getTimelineForOrder(order, List.of(payment), shipment, List.of());

        assertEquals(4, timeline.size());
        assertEquals("pending", timeline.get(0).getToStatus());
        assertEquals("paid", timeline.get(1).getToStatus());
        assertEquals("shipping", timeline.get(2).getToStatus());
        assertEquals("delivered", timeline.get(3).getToStatus());
    }
}
