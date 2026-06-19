package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderResponse;
import com.velaro.velaro_backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getUserOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.getUserOrders(authentication.getName()));
    }

    @GetMapping("/manager/all")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDetailResponse> getOrderDetail(Authentication authentication, @PathVariable int id) {
        return ResponseEntity.ok(orderService.getOrderDetail(authentication.getName(), id));
    }

}
