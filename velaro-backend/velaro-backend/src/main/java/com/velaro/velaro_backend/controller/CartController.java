package com.velaro.velaro_backend.controller;

import com.velaro.velaro_backend.dto.request.CartItemRequest;
import com.velaro.velaro_backend.dto.request.UpdateCartItemRequest;
import com.velaro.velaro_backend.dto.response.CartResponse;
import com.velaro.velaro_backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<CartResponse> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(Authentication authentication, @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addItem(authentication.getName(), request));
    }

    @PutMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> updateItem(Authentication authentication, @PathVariable int cartItemId,
            @RequestBody UpdateCartItemRequest request) {
        return ResponseEntity.ok(cartService.updateItem(authentication.getName(), cartItemId, request.getQuantity()));
    }

    @DeleteMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> removeItem(Authentication authentication, @PathVariable int cartItemId) {
        return ResponseEntity.ok(cartService.removeItem(authentication.getName(), cartItemId));
    }

    @PostMapping("/sync")
    public ResponseEntity<CartResponse> syncCart(Authentication authentication, @RequestBody java.util.List<CartItemRequest> requests) {
        return ResponseEntity.ok(cartService.syncCart(authentication.getName(), requests));
    }
}