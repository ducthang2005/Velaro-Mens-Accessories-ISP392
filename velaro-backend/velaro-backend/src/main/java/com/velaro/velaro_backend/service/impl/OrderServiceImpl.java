package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderItemDto;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.service.NotificationService;
import com.velaro.velaro_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final AccountRepository accountRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final NotificationService notificationService; // <-- field mới, Lombok tự thêm vào constructor

    @Override
    @Transactional
    public Order createOrderFromCart(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Cart cart = cartRepository.findByAccountAccountId(account.getAccountId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findByCartCartId(cart.getCartId());
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setAccount(account);
        order.setOrderCode("ORDER_" + UUID.randomUUID().toString().substring(0, 8));
        order.setOrderStatus("pending");
        order.setShippingFee(BigDecimal.ZERO);
        order.setCreatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        for (CartItem item : cartItems) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setVariant(item.getVariant());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setAddedAt(LocalDateTime.now());
            orderItemRepository.save(orderItem);
        }

        cartItemRepository.deleteAll(cartItems);

        // === THÔNG BÁO: đặt hàng thành công ===
        notificationService.createNotification(
                account.getAccountId(),
                "Đặt hàng thành công",
                "Đơn hàng " + savedOrder.getOrderCode() + " của bạn đã được tạo thành công và đang chờ xác nhận.",
                NotificationType.ORDER_SUCCESS
        );

        return savedOrder;
    }

    @Override
    @Transactional
    public void processMomoIpn(String orderCode, int resultCode, BigDecimal amount, String transId) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderCode));

        if (resultCode == 0) {
            order.setOrderStatus("paid");
        } else {
            order.setOrderStatus("failed");
        }
        orderRepository.save(order);

        PaymentMethod momoMethod = getOrCreateMomoMethod();

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(momoMethod);
        payment.setTransactionCode(transId);
        payment.setAmount(amount);
        payment.setPaymentStatus(resultCode == 0 ? "completed" : "failed");
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // === THÔNG BÁO: kết quả thanh toán MoMo ===
        notificationService.createNotification(
                order.getAccount().getAccountId(),
                resultCode == 0 ? "Thanh toán thành công" : "Thanh toán thất bại",
                resultCode == 0
                        ? "Đơn hàng " + order.getOrderCode() + " đã được thanh toán thành công qua MoMo."
                        : "Thanh toán cho đơn hàng " + order.getOrderCode() + " không thành công. Vui lòng thử lại.",
                resultCode == 0 ? NotificationType.PAYMENT_SUCCESS : NotificationType.PAYMENT_FAILED
        );
    }

    private PaymentMethod getOrCreateMomoMethod() {
        List<PaymentMethod> methods = paymentMethodRepository.findAll();
        for (PaymentMethod m : methods) {
            if ("MoMo".equalsIgnoreCase(m.getMethodName())) {
                return m;
            }
        }
        PaymentMethod momo = new PaymentMethod();
        momo.setMethodName("MoMo");
        momo.setProviderName("MoMo Sandbox");
        momo.setDescription("Thanh toan qua vi MoMo");
        return paymentMethodRepository.save(momo);
    }

    @Override
    public List<OrderResponse> getUserOrders(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        List<Order> orders = orderRepository.findByAccountAccountIdOrderByCreatedAtDesc(account.getAccountId());

        return orders.stream().map(order -> {
            OrderResponse res = new OrderResponse();
            res.setOrderId(order.getOrderId());
            res.setOrderCode(order.getOrderCode());
            res.setOrderStatus(order.getOrderStatus());
            res.setCreatedAt(order.getCreatedAt());

            List<OrderItem> items = orderItemRepository.findByOrderOrderId(order.getOrderId());
            BigDecimal totalAmount = items.stream()
                    .map(i -> i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .add(order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO);
            res.setTotalAmount(totalAmount);

            return res;
        }).collect(Collectors.toList());
    }

    @Override
    public OrderDetailResponse getOrderDetail(String email, int orderId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (!order.getAccount().getAccountId().equals(account.getAccountId()) &&
            !account.getRole().equalsIgnoreCase("MANAGER")) {
            throw new RuntimeException("No permission to view this order");
        }

        List<OrderItem> items = orderItemRepository.findByOrderOrderId(orderId);
        List<Payment> payments = paymentRepository.findByOrderOrderId(orderId);

        OrderDetailResponse res = new OrderDetailResponse();
        res.setOrderId(order.getOrderId());
        res.setOrderCode(order.getOrderCode());
        res.setOrderStatus(order.getOrderStatus());
        res.setShippingFee(order.getShippingFee());
        res.setCreatedAt(order.getCreatedAt());

        res.setCustomerName(account.getFullName());
        res.setCustomerPhone(account.getPhone());
        res.setCustomerAddress(account.getAddress());

        BigDecimal totalAmount = items.stream()
                .map(i -> i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .add(order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO);
        res.setTotalAmount(totalAmount);

        if (!payments.isEmpty()) {
            Payment p = payments.get(0);
            res.setPaymentMethod(p.getPaymentMethod().getMethodName());
            res.setTransactionCode(p.getTransactionCode());
        }

        List<OrderItemDto> itemDtos = items.stream().map(i -> {
            OrderItemDto dto = new OrderItemDto();
            dto.setOrderItemId(i.getOrderItemId());
            dto.setProductId(i.getVariant().getProduct().getProductId());
            dto.setProductName(i.getVariant().getProduct().getProductName());
            dto.setColor(i.getVariant().getColor());
            dto.setSize(i.getVariant().getSize());
            dto.setQuantity(i.getQuantity());
            dto.setUnitPrice(i.getVariant().getPrice());
            dto.setSubtotal(i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
            return dto;
        }).collect(Collectors.toList());

        res.setItems(itemDtos);

        return res;
    }
}