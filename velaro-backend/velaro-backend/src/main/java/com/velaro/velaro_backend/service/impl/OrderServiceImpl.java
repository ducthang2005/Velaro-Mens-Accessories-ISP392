package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.constant.NotificationType;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderItemDto;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.notification.enums.NotificationCategory;
import com.velaro.velaro_backend.notification.event.NotificationRequestedEvent;
import com.velaro.velaro_backend.notification.service.NotificationDispatchService;
import com.velaro.velaro_backend.service.EmailService;
import com.velaro.velaro_backend.service.InventoryService;
import com.velaro.velaro_backend.service.OrderService;
import com.velaro.velaro_backend.service.OrderStatusHistoryService;
import com.velaro.velaro_backend.service.SecurityLogService;
import com.velaro.velaro_backend.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    @Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String frontendUrl;

    private final AccountRepository accountRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final NotificationDispatchService notificationDispatchService;
    private final VoucherService voucherService;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final ShipmentRepository shipmentRepository;
    private final ReturnRequestRepository returnRequestRepository;
    private final OrderStatusHistoryService orderStatusHistoryService;
    private final InventoryService inventoryService;
    private final ComboRepository comboRepository;
    private final ProductImageRepository productImageRepository;
    private final SecurityLogService securityLogService;

    @Override
    @Transactional
    public Order createOrderFromCart(String email, String voucherCode, BigDecimal shippingFee,
            String shippingName, String shippingPhone, String shippingAddress,
            String shippingWardCode, Integer shippingDistrictId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Cart cart = cartRepository.findByAccountAccountId(account.getAccountId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findByCartCartId(cart.getCartId());
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        BigDecimal totalCartValue = cartItems.stream()
                .map(i -> {
                    BigDecimal price = BigDecimal.ZERO;
                    if (i.getComboId() != null) {
                        Combo c = comboRepository.findById(i.getComboId()).orElse(null);
                        if (c != null) price = BigDecimal.valueOf(c.getPrice());
                    } else if (i.getVariant() != null) {
                        price = i.getVariant().getPrice();
                    }
                    return price.multiply(BigDecimal.valueOf(i.getQuantity()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalCartItems = cartItems.stream()
                .mapToInt(CartItem::getQuantity)
                .sum();

        Voucher appliedVoucher = null;
        if (voucherCode != null && !voucherCode.trim().isEmpty()) {
            voucherService.calculateDiscountAndValidate(voucherCode, email, totalCartValue, totalCartItems);
            appliedVoucher = voucherRepository.findByVoucherCode(voucherCode)
                    .orElseThrow(() -> new RuntimeException("MSG10: Voucher is invalid or expired."));
        }

        Order order = new Order();
        order.setAccount(account);
        String datePart = java.time.format.DateTimeFormatter.ofPattern("yyMMdd").format(LocalDateTime.now());
        String randomPart = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        order.setOrderCode("VLR-" + datePart + "-" + randomPart);
        order.setOrderStatus("pending");
        order.setShippingFee(shippingFee != null ? shippingFee : BigDecimal.ZERO);
        order.setShippingName(shippingName != null ? shippingName : account.getFullName());
        order.setShippingPhone(shippingPhone != null ? shippingPhone : account.getPhone());
        order.setShippingAddress(shippingAddress != null ? shippingAddress : account.getAddress());
        order.setShippingWardCode(shippingWardCode);
        order.setShippingDistrictId(shippingDistrictId);
        order.setCreatedAt(LocalDateTime.now());

        if (appliedVoucher != null) {
            order.setVoucher(appliedVoucher);
            appliedVoucher.setUsedCount(appliedVoucher.getUsedCount() + 1);
            voucherRepository.save(appliedVoucher);

            UserVoucher uv = new UserVoucher();
            uv.setAccount(account);
            uv.setVoucher(appliedVoucher);
            uv.setUsedAt(LocalDateTime.now());
            uv.setStatus("used");
            userVoucherRepository.save(uv);
        }

        Order savedOrder = orderRepository.save(order);
        orderStatusHistoryService.record(savedOrder, null, "pending", "CUSTOMER", "Đơn hàng đã được đặt");

        for (CartItem item : cartItems) {
            if (item.getVariant() != null) {
                inventoryService.checkAndReduceStock(item.getVariant().getVariantId(), item.getQuantity());
            } else if (item.getComboId() != null && item.getComboVariantIds() != null) {
                String[] vIds = item.getComboVariantIds().split(",");
                for (String vIdStr : vIds) {
                    if (!vIdStr.trim().isEmpty()) {
                        inventoryService.checkAndReduceStock(Integer.parseInt(vIdStr.trim()), item.getQuantity());
                    }
                }
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setVariant(item.getVariant());
            orderItem.setComboId(item.getComboId());
            orderItem.setComboSelections(item.getComboSelections());
            orderItem.setComboVariantIds(item.getComboVariantIds());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setAddedAt(LocalDateTime.now());
            orderItemRepository.save(orderItem);
        }

        cartItemRepository.deleteAll(cartItems);

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .title("Đặt hàng thành công")
                .message("Đơn hàng " + savedOrder.getOrderCode() + " của bạn đã được tạo thành công và đang chờ xác nhận.")
                .type(NotificationType.ORDER_SUCCESS)
                .category(NotificationCategory.ORDER.name())
                .actionUrl("/customer/orders/" + savedOrder.getOrderCode())
                .referenceType("ORDER")
                .referenceId(savedOrder.getOrderCode())
                .dedupKey("ORDER_CREATED:" + savedOrder.getOrderCode())
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(false)
                .build());

        BigDecimal discountAmount = appliedVoucher != null
                ? calculateDiscountAmount(appliedVoucher, totalCartValue)
                : BigDecimal.ZERO;
        BigDecimal estimatedOrderTotal = totalCartValue
                .subtract(discountAmount)
                .add(savedOrder.getShippingFee() != null ? savedOrder.getShippingFee() : BigDecimal.ZERO)
                .max(BigDecimal.ZERO);

        notificationDispatchService.notifyStaffAndManagersNewOrder(
                savedOrder.getOrderCode(), account.getFullName(), estimatedOrderTotal);

        return savedOrder;
    }

    @Override
    @Transactional
    public void processVnPayPayment(String orderCode, String responseCode, BigDecimal amount, String transId) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderCode));

        if ("paid".equalsIgnoreCase(order.getOrderStatus())) {
            return; // Order already confirmed by Return URL or earlier IPN
        }

        boolean isSuccess = "00".equals(responseCode);
        String previousStatus = order.getOrderStatus();

        Map<String, Object> emailParams = null;
        if (isSuccess) {
            order.setOrderStatus("paid");
            orderRepository.save(order);
            orderStatusHistoryService.record(order, previousStatus, "paid", "PAYMENT_GATEWAY", "Thanh toán thành công qua VNPAY");
            try {
                OrderDetailResponse detail = getOrderDetail(order.getAccount().getEmail(), order.getOrderId());
                emailParams = EmailService.buildOrderConfirmationParams(detail, frontendUrl);
            } catch (Exception e) {
                System.err.println("Failed to prepare VNPAY confirmation email: " + e.getMessage());
            }
        } else {
            order.setOrderStatus("failed");
            orderStatusHistoryService.record(order, previousStatus, "failed", "PAYMENT_GATEWAY",
                    "Thanh toán VNPAY thất bại (Mã: " + responseCode + ")");
            if (order.getVoucher() != null) {
                Voucher v = order.getVoucher();
                v.setUsedCount(Math.max(0, v.getUsedCount() - 1));
                voucherRepository.save(v);

                userVoucherRepository.findByAccountAccountIdAndVoucherVoucherId(
                        order.getAccount().getAccountId(), v.getVoucherId()).forEach(uv -> {
                            uv.setStatus("available");
                            userVoucherRepository.save(uv);
                        });
            }
        }
        orderRepository.save(order);

        PaymentMethod vnpayMethod = getOrCreateVnPayMethod();

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(vnpayMethod);
        payment.setTransactionCode(transId);
        payment.setAmount(amount);
        payment.setPaymentStatus(isSuccess ? "completed" : "failed");
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);

        String dedup = isSuccess
                ? "VNPAY_PAID:" + order.getOrderCode()
                : "VNPAY_FAILED:" + order.getOrderCode() + ":" + (transId != null ? transId : "ERR");

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(order.getAccount().getAccountId())
                .recipientEmail(order.getAccount().getEmail())
                .recipientName(order.getAccount().getFullName())
                .title(isSuccess ? "Thanh toán thành công" : "Thanh toán thất bại")
                .message(isSuccess
                        ? "Đơn hàng " + order.getOrderCode() + " đã được thanh toán thành công qua VNPAY."
                        : "Thanh toán cho đơn hàng " + order.getOrderCode() + " không thành công. Vui lòng thử lại.")
                .type(isSuccess ? NotificationType.PAYMENT_SUCCESS : NotificationType.PAYMENT_FAILED)
                .category(NotificationCategory.PAYMENT.name())
                .actionUrl("/customer/orders/" + order.getOrderCode())
                .referenceType("ORDER")
                .referenceId(order.getOrderCode())
                .dedupKey(dedup)
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(isSuccess && emailParams != null)
                .emailSubject("[Velaro] Đơn hàng của bạn đã được xác nhận - #" + order.getOrderCode())
                .emailTemplateCode("ORDER_CONFIRMATION")
                .emailTemplateParams(emailParams)
                .realtimeEventName(isSuccess ? "payment_confirmed" : null)
                .realtimeData(isSuccess ? Map.of("orderCode", order.getOrderCode(), "status", "paid", "method", "VNPAY") : null)
                .build());
    }

    @Override
    @Transactional
    public void processCodPayment(String orderCode, BigDecimal amount) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderCode));

        PaymentMethod codMethod = paymentMethodRepository.findByMethodName("COD")
                .orElseGet(() -> {
                    PaymentMethod pm = new PaymentMethod();
                    pm.setMethodName("COD");
                    pm.setProviderName("Cash On Delivery");
                    pm.setDescription("Thanh toán khi nhận hàng");
                    return paymentMethodRepository.save(pm);
                });

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(codMethod);
        payment.setTransactionCode("COD-" + System.currentTimeMillis());
        payment.setAmount(amount);
        payment.setPaymentStatus("pending");
        paymentRepository.save(payment);

        // Đơn COD cần được staff xác nhận thủ công
        // (Đã được OrderScheduler bỏ qua nên không lo bị hủy)

        Map<String, Object> emailParams = null;
        try {
            OrderDetailResponse detail = getOrderDetail(order.getAccount().getEmail(), order.getOrderId());
            emailParams = EmailService.buildOrderConfirmationParams(detail, frontendUrl);
        } catch (Exception e) {
            System.err.println("Failed to prepare COD confirmation email: " + e.getMessage());
        }

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(order.getAccount().getAccountId())
                .recipientEmail(order.getAccount().getEmail())
                .recipientName(order.getAccount().getFullName())
                .title("Đặt hàng thành công (COD)")
                .message("Đơn hàng " + order.getOrderCode() + " đã được đặt thành công và đang chờ xác nhận từ cửa hàng.")
                .type(NotificationType.ORDER_SUCCESS)
                .category(NotificationCategory.ORDER.name())
                .actionUrl("/customer/orders/" + order.getOrderCode())
                .referenceType("ORDER")
                .referenceId(order.getOrderCode())
                .dedupKey("COD_CONFIRMED:" + order.getOrderCode())
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(emailParams != null)
                .emailSubject("[Velaro] Đơn hàng của bạn đã được xác nhận - #" + order.getOrderCode())
                .emailTemplateCode("ORDER_CONFIRMATION")
                .emailTemplateParams(emailParams)
                .build());
    }

    private PaymentMethod getOrCreateVnPayMethod() {
        List<PaymentMethod> methods = paymentMethodRepository.findAll();
        for (PaymentMethod m : methods) {
            if ("VNPAY".equalsIgnoreCase(m.getMethodName())) {
                return m;
            }
        }
        PaymentMethod vnpay = new PaymentMethod();
        vnpay.setMethodName("VNPAY");
        vnpay.setProviderName("VNPAY Sandbox");
        vnpay.setDescription("Cổng thanh toán VNPAY (Thẻ ATM/QR/Quốc tế)");
        return paymentMethodRepository.save(vnpay);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(String email) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        List<Order> orders = orderRepository.findByAccountIdWithDetailsOrderByCreatedAtDesc(account.getAccountId());
        if (orders.isEmpty()) return List.of();

        List<Integer> orderIds = orders.stream().map(Order::getOrderId).toList();

        java.util.Map<Integer, List<OrderItem>> itemsMap = orderItemRepository.findByOrderOrderIdInWithDetails(orderIds)
                .stream().collect(Collectors.groupingBy(i -> i.getOrder().getOrderId()));

        java.util.Map<Integer, List<Payment>> paymentsMap = paymentRepository.findByOrderOrderIdInWithMethod(orderIds)
                .stream().collect(Collectors.groupingBy(p -> p.getOrder().getOrderId()));

        // Pre-fetch combos and product images in batch to eliminate N+1 queries
        List<OrderItem> allItems = itemsMap.values().stream().flatMap(java.util.Collection::stream).toList();
        java.util.Map<Integer, Combo> comboCache = buildComboCache(allItems);
        java.util.Map<Integer, String> imageCache = buildImageCache(allItems);

        return orders.stream().map(order -> {
            int oid = order.getOrderId();
            List<OrderItem> items = itemsMap.getOrDefault(oid, List.of());
            List<Payment> payments = paymentsMap.getOrDefault(oid, List.of());
            String paymentMethodName = payments.isEmpty() ? null : payments.get(0).getPaymentMethod().getMethodName();
            return buildOrderResponse(order, items, paymentMethodName, comboCache, imageCache);
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        List<Order> orders = orderRepository.findAllWithDetailsOrderByCreatedAtDesc();
        if (orders.isEmpty()) return List.of();

        List<Integer> orderIds = orders.stream().map(Order::getOrderId).toList();

        java.util.Map<Integer, List<OrderItem>> itemsMap = orderItemRepository.findByOrderOrderIdInWithDetails(orderIds)
                .stream().collect(Collectors.groupingBy(i -> i.getOrder().getOrderId()));

        java.util.Map<Integer, List<Payment>> paymentsMap = paymentRepository.findByOrderOrderIdInWithMethod(orderIds)
                .stream().collect(Collectors.groupingBy(p -> p.getOrder().getOrderId()));

        // Pre-fetch combos and product images in batch to eliminate N+1 queries
        List<OrderItem> allItems = itemsMap.values().stream().flatMap(java.util.Collection::stream).toList();
        java.util.Map<Integer, Combo> comboCache = buildComboCache(allItems);
        java.util.Map<Integer, String> imageCache = buildImageCache(allItems);

        return orders.stream().map(order -> {
            int oid = order.getOrderId();
            List<OrderItem> items = itemsMap.getOrDefault(oid, List.of());
            List<Payment> payments = paymentsMap.getOrDefault(oid, List.of());
            String paymentMethodName = payments.isEmpty() ? null : payments.get(0).getPaymentMethod().getMethodName();
            return buildOrderResponse(order, items, paymentMethodName, comboCache, imageCache);
        }).collect(Collectors.toList());
    }

    /** Pre-fetch all Combos needed by items in one batch query */
    private java.util.Map<Integer, Combo> buildComboCache(List<OrderItem> items) {
        List<Integer> comboIds = items.stream()
                .filter(i -> i.getComboId() != null)
                .map(OrderItem::getComboId)
                .distinct().toList();
        if (comboIds.isEmpty()) return java.util.Collections.emptyMap();
        return comboRepository.findAllById(comboIds).stream()
                .collect(Collectors.toMap(Combo::getComboId, c -> c));
    }

    /** Pre-fetch thumbnail image URLs for all products in one batch query */
    private java.util.Map<Integer, String> buildImageCache(List<OrderItem> items) {
        List<Integer> productIds = items.stream()
                .filter(i -> i.getVariant() != null && i.getVariant().getProduct() != null)
                .map(i -> i.getVariant().getProduct().getProductId())
                .distinct().toList();
        if (productIds.isEmpty()) return java.util.Collections.emptyMap();
        java.util.Map<Integer, String> cache = new java.util.HashMap<>();
        productImageRepository.findByProductProductIdIn(productIds).stream()
                .filter(ProductImage::isThumbnail)
                .forEach(img -> cache.putIfAbsent(img.getProduct().getProductId(), img.getImageUrl()));
        return cache;
    }


    private OrderResponse buildOrderResponse(Order order, List<OrderItem> items, String paymentMethodName) {
        return buildOrderResponse(order, items, paymentMethodName, java.util.Collections.emptyMap(), java.util.Collections.emptyMap());
    }

    private OrderResponse buildOrderResponse(Order order, List<OrderItem> items, String paymentMethodName,
            java.util.Map<Integer, Combo> comboCache, java.util.Map<Integer, String> imageCache) {
        OrderResponse res = new OrderResponse();
        res.setOrderId(order.getOrderId());
        res.setOrderCode(order.getOrderCode());
        res.setOrderStatus(order.getOrderStatus());
        res.setTrackingCode(order.getTrackingCode());
        res.setCreatedAt(order.getCreatedAt());
        res.setShippingFee(order.getShippingFee());

        BigDecimal subtotal = items.stream()
                .map(i -> {
                    if (i.getComboId() != null) {
                        Combo c = comboCache.get(i.getComboId());
                        if (c == null) c = comboRepository.findById(i.getComboId()).orElse(null);
                        return c != null ? BigDecimal.valueOf(c.getPrice()).multiply(BigDecimal.valueOf(i.getQuantity())) : BigDecimal.ZERO;
                    } else if (i.getVariant() != null) {
                        return i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
                    }
                    return BigDecimal.ZERO;
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        if (order.getVoucher() != null) {
            discount = calculateDiscountAmount(order.getVoucher(), subtotal);
        }

        BigDecimal totalAmount = subtotal.subtract(discount)
                .add(order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO);

        res.setTotalAmount(totalAmount.max(BigDecimal.ZERO));

        res.setItems(items.stream().map(item -> {
            OrderItemDto itemDto = new OrderItemDto();
            itemDto.setOrderItemId(item.getOrderItemId());
            itemDto.setQuantity(item.getQuantity());

            if (item.getComboId() != null) {
                Combo combo = comboCache.get(item.getComboId());
                if (combo == null) combo = comboRepository.findById(item.getComboId()).orElse(null);
                if (combo != null) {
                    itemDto.setComboId(combo.getComboId());
                    itemDto.setProductName(combo.getComboName());
                    itemDto.setImageUrl(combo.getImageUrl());
                    itemDto.setComboSelections(item.getComboSelections());
                    itemDto.setUnitPrice(BigDecimal.valueOf(combo.getPrice()));
                    itemDto.setSubtotal(BigDecimal.valueOf(combo.getPrice()).multiply(BigDecimal.valueOf(item.getQuantity())));
                }
            } else if (item.getVariant() != null) {
                ProductVariant variant = item.getVariant();
                Product product = variant.getProduct();
                String imageUrl = imageCache.get(product.getProductId());
                if (imageUrl == null) {
                    imageUrl = productImageRepository.findByProductProductId(product.getProductId())
                            .stream().filter(ProductImage::isThumbnail)
                            .map(ProductImage::getImageUrl).findFirst().orElse(null);
                }
                itemDto.setProductId(product.getProductId());
                itemDto.setProductName(product.getProductName());
                itemDto.setImageUrl(imageUrl);
                itemDto.setColor(variant.getColor());
                itemDto.setSize(variant.getSize());
                itemDto.setUnitPrice(variant.getPrice());
                itemDto.setSubtotal(variant.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            }
            return itemDto;
        }).collect(Collectors.toList()));

        res.setPaymentMethod(paymentMethodName);
        return res;
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDetailResponse getOrderDetail(String email, int orderId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        boolean isStaffOrManager = account.getRole().equalsIgnoreCase("MANAGER")
                || account.getRole().equalsIgnoreCase("STAFF");

        if (!order.getAccount().getAccountId().equals(account.getAccountId()) && !isStaffOrManager) {
            throw new RuntimeException("No permission to view this order");
        }

        List<OrderItem> items = orderItemRepository.findByOrderOrderId(orderId);
        List<Payment> payments = paymentRepository.findByOrderOrderId(orderId);

        // Pre-fetch combos and images in batch
        java.util.Map<Integer, Combo> comboCache = buildComboCache(items);
        java.util.Map<Integer, String> imageCache = buildImageCache(items);

        OrderDetailResponse res = new OrderDetailResponse();
        res.setOrderId(order.getOrderId());
        res.setOrderCode(order.getOrderCode());
        res.setOrderStatus(order.getOrderStatus());
        res.setShippingFee(order.getShippingFee());
        res.setCreatedAt(order.getCreatedAt());
        res.setTrackingCode(order.getTrackingCode());
        res.setShippingService(order.getShippingService());

        res.setCustomerName(order.getShippingName() != null ? order.getShippingName() : account.getFullName());
        res.setCustomerPhone(order.getShippingPhone() != null ? order.getShippingPhone() : account.getPhone());
        res.setCustomerAddress(order.getShippingAddress() != null ? order.getShippingAddress() : account.getAddress());
        res.setShippingWardCode(order.getShippingWardCode());
        res.setShippingDistrictId(order.getShippingDistrictId());

        BigDecimal subtotal = items.stream()
                .map(i -> {
                    if (i.getComboId() != null) {
                        Combo c = comboCache.get(i.getComboId());
                        return c != null ? BigDecimal.valueOf(c.getPrice()).multiply(BigDecimal.valueOf(i.getQuantity())) : BigDecimal.ZERO;
                    } else if (i.getVariant() != null) {
                        return i.getVariant().getPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
                    }
                    return BigDecimal.ZERO;
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        if (order.getVoucher() != null) {
            discount = calculateDiscountAmount(order.getVoucher(), subtotal);
        }

        BigDecimal totalAmount = subtotal.subtract(discount)
                .add(order.getShippingFee() != null ? order.getShippingFee() : BigDecimal.ZERO);

        res.setTotalAmount(totalAmount.max(BigDecimal.ZERO));

        if (!payments.isEmpty()) {
            Payment p = payments.get(0);
            res.setPaymentMethod(p.getPaymentMethod().getMethodName());
            res.setTransactionCode(p.getTransactionCode());
        }

        List<OrderItemDto> itemDtos = items.stream().map(i -> {
            OrderItemDto dto = new OrderItemDto();
            dto.setOrderItemId(i.getOrderItemId());
            dto.setQuantity(i.getQuantity());

            if (i.getComboId() != null) {
                Combo combo = comboCache.get(i.getComboId());
                if (combo != null) {
                    dto.setComboId(combo.getComboId());
                    dto.setProductName(combo.getComboName());
                    dto.setImageUrl(combo.getImageUrl());
                    dto.setComboSelections(i.getComboSelections());
                    dto.setUnitPrice(BigDecimal.valueOf(combo.getPrice()));
                    dto.setSubtotal(BigDecimal.valueOf(combo.getPrice()).multiply(BigDecimal.valueOf(i.getQuantity())));
                }
            } else if (i.getVariant() != null) {
                ProductVariant variant = i.getVariant();
                Product product = variant.getProduct();
                String imageUrl = imageCache.get(product.getProductId());
                dto.setProductId(product.getProductId());
                dto.setProductName(product.getProductName());
                dto.setImageUrl(imageUrl);
                dto.setColor(variant.getColor());
                dto.setSize(variant.getSize());
                dto.setUnitPrice(variant.getPrice());
                dto.setSubtotal(variant.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
            }
            return dto;
        }).collect(Collectors.toList());

        res.setItems(itemDtos);

        Shipment shipment = shipmentRepository.findByOrderOrderId(orderId).orElse(null);
        List<ReturnRequest> returnRequests = returnRequestRepository.findByOrderOrderIdOrderByCreatedAtAsc(orderId);
        res.setTimeline(orderStatusHistoryService.getTimelineForOrder(order, payments, shipment, returnRequests));

        return res;
    }

    @Override
    @Transactional
    public void completeOrder(String email, int orderId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        if (!order.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("No permission");
        }
        String previousStatus = order.getOrderStatus();
        order.setOrderStatus("completed");
        orderRepository.save(order);
        orderStatusHistoryService.record(order, previousStatus, "completed", "CUSTOMER", "Khách hàng xác nhận đã nhận hàng");
    }

    @Override
    @Transactional
    public void assignTracking(int orderId, String trackingCode, String shippingService) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        String previousStatus = order.getOrderStatus();
        order.setTrackingCode(trackingCode);
        order.setShippingService(shippingService);
        order.setOrderStatus("shipping");
        orderRepository.save(order);
        orderStatusHistoryService.record(order, previousStatus, "shipping", "STAFF",
                "Đã giao cho ĐVVC (" + (shippingService != null ? shippingService : "GHN") + " - " + trackingCode + ")");

        // Update or Create Shipment
        Shipment shipment = shipmentRepository.findByOrderOrderId(orderId).orElse(new Shipment());
        if (shipment.getOrder() == null) {
            shipment.setOrder(order);
        }
        shipment.setTrackingCode(trackingCode);
        shipment.setShipmentStatus("shipping");
        shipment.setShippedAt(LocalDateTime.now());
        shipmentRepository.save(shipment);

        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(order.getAccount().getAccountId())
                .title("Đơn hàng đang được giao")
                .message("Đơn hàng " + order.getOrderCode() + " đã được giao cho đơn vị vận chuyển. Mã vận đơn: " + trackingCode)
                .type(NotificationType.SHIPPING_UPDATE)
                .category(NotificationCategory.SHIPPING.name())
                .actionUrl("/customer/orders/" + order.getOrderCode())
                .referenceType("ORDER")
                .referenceId(order.getOrderCode())
                .dedupKey("ORDER_SHIPPING:" + order.getOrderCode())
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(false)
                .build());
    }

    @Override
    @Transactional
    public void updateOrderStatus(int orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        String previousStatus = order.getOrderStatus();
        order.setOrderStatus(status);
        orderRepository.save(order);
        orderStatusHistoryService.record(order, previousStatus, status, "STAFF", describeStaffStatusNote(status));
        securityLogService.logCurrentActorAction(
                "cancelled".equalsIgnoreCase(status) ? "ORDER_CANCEL" : "ORDER_STATUS_UPDATE",
                "Đơn hàng #" + order.getOrderCode() + ": " + previousStatus + " -> " + status,
                null
        );

        if ("delivered".equals(status)) {
            Shipment shipment = shipmentRepository.findByOrderOrderId(orderId).orElse(new Shipment());
            if (shipment.getOrder() == null) {
                shipment.setOrder(order);
            }
            if (shipment.getTrackingCode() == null && order.getTrackingCode() != null) {
                shipment.setTrackingCode(order.getTrackingCode());
            }
            shipment.setShipmentStatus("delivered");
            shipment.setDeliveredAt(LocalDateTime.now());
            shipmentRepository.save(shipment);

            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(order.getAccount().getAccountId())
                    .recipientEmail(order.getAccount().getEmail())
                    .recipientName(order.getAccount().getFullName())
                    .title("Giao hàng thành công")
                    .message("Đơn hàng " + order.getOrderCode() + " đã được giao thành công.")
                    .type(NotificationType.DELIVERED)
                    .category(NotificationCategory.SHIPPING.name())
                    .actionUrl("/customer/orders/" + order.getOrderCode())
                    .referenceType("ORDER")
                    .referenceId(order.getOrderCode())
                    .dedupKey("ORDER_DELIVERED:" + order.getOrderCode())
                    .mandatory(false)
                    .sendInApp(true)
                    .sendEmail(true)
                    .emailSubject("[Velaro] Đơn hàng #" + order.getOrderCode() + " đã được giao thành công")
                    .emailTemplateCode("DELIVERY_SUCCESS")
                    .emailTemplateParams(Map.of(
                            "customerName", order.getAccount().getFullName() != null ? order.getAccount().getFullName() : "Quý khách",
                            "orderCode", order.getOrderCode(),
                            "frontendUrl", frontendUrl))
                    .build());
        }
    }

    private String describeStaffStatusNote(String status) {
        if (status == null) {
            return "Cập nhật trạng thái đơn hàng";
        }
        return switch (status.toLowerCase()) {
            case "confirmed" -> "Cửa hàng đã xác nhận đơn và chuẩn bị hàng";
            case "processing" -> "Đơn hàng đang được đóng gói";
            case "shipping" -> "Đơn hàng đang được giao tới khách hàng";
            case "delivered" -> "Đơn hàng đã được giao thành công";
            case "completed" -> "Đơn hàng đã hoàn thành";
            case "cancelled" -> "Đơn hàng đã bị hủy bởi cửa hàng";
            default -> "Cập nhật trạng thái đơn hàng";
        };
    }

    private BigDecimal calculateDiscountAmount(Voucher voucher, BigDecimal subtotal) {
        BigDecimal discount = BigDecimal.ZERO;
        if ("percentage".equalsIgnoreCase(voucher.getDiscountType())) {
            BigDecimal percentage = voucher.getDiscountValue().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
            discount = subtotal.multiply(percentage);
            if (voucher.getMaxDiscount() != null && discount.compareTo(voucher.getMaxDiscount()) > 0) {
                discount = voucher.getMaxDiscount();
            }
        } else if ("fixed".equalsIgnoreCase(voucher.getDiscountType())
                || "amount".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = voucher.getDiscountValue();
        }
        return discount.min(subtotal);
    }

    @Override
    @Transactional
    public void cancelByCustomer(String email, int orderId) {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found: " + email));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        // Kiểm tra đơn hàng thuộc về customer này
        if (!order.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new RuntimeException("Bạn không có quyền hủy đơn hàng này.");
        }

        String status = order.getOrderStatus();
        // Chỉ được hủy khi ở trạng thái "pending" hoặc "paid"
        if (!"pending".equals(status) && !"paid".equals(status)) {
            throw new RuntimeException(
                "Không thể hủy đơn hàng ở trạng thái hiện tại. Chỉ được hủy khi đơn đang 'Chờ xử lý' hoặc 'Đã thanh toán'.");
        }

        order.setOrderStatus("cancelled");
        orderRepository.save(order);
        orderStatusHistoryService.record(order, status, "cancelled", "CUSTOMER", "Khách hàng hủy đơn hàng");

        // Hoàn voucher nếu có
        if (order.getVoucher() != null) {
            Voucher voucher = order.getVoucher();
            voucher.setUsedCount(Math.max(0, voucher.getUsedCount() - 1));
            voucherRepository.save(voucher);

            userVoucherRepository
                    .findByAccountAccountIdAndVoucherVoucherId(
                            account.getAccountId(),
                            voucher.getVoucherId())
                    .forEach(uv -> {
                        uv.setStatus("available");
                        userVoucherRepository.save(uv);
                    });
        }

        // Hoàn lại kho
        List<OrderItem> items = orderItemRepository.findByOrderOrderId(orderId);
        for (OrderItem item : items) {
            if (item.getVariant() != null) {
                inventoryService.restoreStock(item.getVariant().getVariantId(), item.getQuantity());
            } else if (item.getComboId() != null && item.getComboVariantIds() != null) {
                String[] vIds = item.getComboVariantIds().split(",");
                for (String vIdStr : vIds) {
                    if (!vIdStr.trim().isEmpty()) {
                        inventoryService.restoreStock(Integer.parseInt(vIdStr.trim()), item.getQuantity());
                    }
                }
            }
        }

        // Gửi thông báo cho customer
        notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                .accountId(account.getAccountId())
                .title("Đơn hàng đã bị hủy")
                .message("Đơn hàng " + order.getOrderCode() + " đã được hủy theo yêu cầu của bạn.")
                .type(NotificationType.ORDER_CANCELLED)
                .category(NotificationCategory.ORDER.name())
                .actionUrl("/customer/orders/" + order.getOrderCode())
                .referenceType("ORDER")
                .referenceId(order.getOrderCode())
                .dedupKey("ORDER_CANCELLED:" + order.getOrderCode())
                .mandatory(false)
                .sendInApp(true)
                .sendEmail(false)
                .build());
    }

    @Override
    @Transactional
    public void processGhnWebhook(String trackingCode, String status) {
        Order order = orderRepository.findByTrackingCode(trackingCode)
                .orElse(null);
        if (order == null) {
            return; // Not our order or tracking code not assigned yet
        }

        String currentStatus = order.getOrderStatus();
        if ("completed".equals(currentStatus) || "cancelled".equals(currentStatus)
                || "returned".equals(currentStatus)) {
            return; // Terminal states, ignore
        }

        if ("cancel".equalsIgnoreCase(status) || "cancelled".equalsIgnoreCase(status)) {
            // BR-18: Hủy đơn hàng và hoàn voucher
            order.setOrderStatus("cancelled");
            orderRepository.save(order);
            orderStatusHistoryService.record(order, currentStatus, "cancelled", "CARRIER", "Đơn hàng bị hủy bởi hệ thống GHN");

            if (order.getVoucher() != null) {
                Voucher voucher = order.getVoucher();
                voucher.setUsedCount(Math.max(0, voucher.getUsedCount() - 1));
                voucherRepository.save(voucher);

                userVoucherRepository
                        .findByAccountAccountIdAndVoucherVoucherId(
                                order.getAccount().getAccountId(),
                                voucher.getVoucherId())
                        .forEach(uv -> {
                            uv.setStatus("available");
                            userVoucherRepository.save(uv);
                        });
            }

            // Hoàn lại kho
            List<OrderItem> items = orderItemRepository.findByOrderOrderId(order.getOrderId());
            for (OrderItem item : items) {
                if (item.getVariant() != null) {
                    inventoryService.restoreStock(item.getVariant().getVariantId(), item.getQuantity());
                } else if (item.getComboId() != null && item.getComboVariantIds() != null) {
                    String[] vIds = item.getComboVariantIds().split(",");
                    for (String vIdStr : vIds) {
                        if (!vIdStr.trim().isEmpty()) {
                            inventoryService.restoreStock(Integer.parseInt(vIdStr.trim()), item.getQuantity());
                        }
                    }
                }
            }

            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(order.getAccount().getAccountId())
                    .title("Đơn hàng bị hủy")
                    .message("Đơn hàng " + order.getOrderCode() + " đã bị hủy bởi hệ thống GHN.")
                    .type(NotificationType.ORDER_CANCELLED)
                    .category(NotificationCategory.ORDER.name())
                    .actionUrl("/customer/orders/" + order.getOrderCode())
                    .referenceType("ORDER")
                    .referenceId(order.getOrderCode())
                    .dedupKey("GHN_CANCEL:" + order.getOrderCode())
                    .mandatory(false)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());
        } else if ("delivered".equalsIgnoreCase(status) || "finish".equalsIgnoreCase(status)) {
            updateOrderStatus(order.getOrderId(), "delivered");
        } else if ("return".equalsIgnoreCase(status) || "returned".equalsIgnoreCase(status)) {
            order.setOrderStatus("returned");
            orderRepository.save(order);
            orderStatusHistoryService.record(order, currentStatus, "returned", "CARRIER",
                    "Đơn hàng giao không thành công và đang được hoàn về kho");

            Shipment shipment = shipmentRepository.findByOrderOrderId(order.getOrderId()).orElse(null);
            if (shipment != null) {
                shipment.setShipmentStatus("returned");
                shipmentRepository.save(shipment);
            }

            notificationDispatchService.enqueue(NotificationRequestedEvent.builder()
                    .accountId(order.getAccount().getAccountId())
                    .title("Đơn hàng hoàn về")
                    .message("Đơn hàng " + order.getOrderCode() + " giao không thành công và đang được hoàn về kho.")
                    .type(NotificationType.SHIPPING_UPDATE)
                    .category(NotificationCategory.SHIPPING.name())
                    .actionUrl("/customer/orders/" + order.getOrderCode())
                    .referenceType("ORDER")
                    .referenceId(order.getOrderCode())
                    .dedupKey("GHN_RETURN:" + order.getOrderCode())
                    .mandatory(false)
                    .sendInApp(true)
                    .sendEmail(false)
                    .build());
        }
    }
}