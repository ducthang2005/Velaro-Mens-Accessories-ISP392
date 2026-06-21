package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import java.math.BigDecimal;
import java.util.List;

public interface OrderService {
    Order createOrderFromCart(String email, String voucherCode);
    void processMomoIpn(String orderCode, int resultCode, BigDecimal amount, String transId);
    List<OrderResponse> getUserOrders(String email);
    List<OrderResponse> getAllOrders();
    OrderDetailResponse getOrderDetail(String email, int orderId);
    void assignTracking(int orderId, String trackingCode, String shippingService); // <-- THÊM
}