package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.CartItemRequest;
import com.velaro.velaro_backend.dto.response.CartResponse;

public interface CartService {
    CartResponse getCart(String email);
    CartResponse addItem(String email, CartItemRequest request);
    CartResponse updateItem(String email, int cartItemId, int quantity);
    CartResponse removeItem(String email, int cartItemId);
    CartResponse syncCart(String email, java.util.List<CartItemRequest> items);
}