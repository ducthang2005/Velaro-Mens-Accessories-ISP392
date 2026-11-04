package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.entity.Order;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import java.math.BigDecimal;
import java.util.List;

public interface OrderService {
    Order createOrderFromCart(String email, String voucherCode, BigDecimal shippingFee,
            String shippingName, String shippingPhone, String shippingAddress,
            String shippingWardCode, Integer shippingDistrictId);

    void processVnPayPayment(String orderCode, String responseCode, BigDecimal amount, String transId);

    void processCodPayment(String orderCode, BigDecimal amount);

    List<OrderResponse> getUserOrders(String email);

    List<OrderResponse> getAllOrders();

    OrderDetailResponse getOrderDetail(String email, int orderId);

    void completeOrder(String email, int orderId);

    void assignTracking(int orderId, String trackingCode, String shippingService);

    void updateOrderStatus(int orderId, String status);

    void processGhnWebhook(String trackingCode, String status);

    void cancelByCustomer(String email, int orderId);
}