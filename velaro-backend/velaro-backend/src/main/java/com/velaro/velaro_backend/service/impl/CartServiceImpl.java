package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.CartItemRequest;
import com.velaro.velaro_backend.dto.response.CartItemResponse;
import com.velaro.velaro_backend.dto.response.CartResponse;
import com.velaro.velaro_backend.entity.*;
import com.velaro.velaro_backend.repository.*;
import com.velaro.velaro_backend.service.CartService;
import com.velaro.velaro_backend.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final AccountRepository accountRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductImageRepository productImageRepository;
    private final InventoryService inventoryService;

    @Override
    public CartResponse getCart(String email) {
        Account account = getAccount(email);
        Cart cart = getOrCreateCart(account);
        return toCartResponse(cart);
    }

    @Override
    public CartResponse addItem(String email, CartItemRequest request) {
        Account account = getAccount(email);
        Cart cart = getOrCreateCart(account);

        ProductVariant variant = variantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new RuntimeException("Variant not found: " + request.getVariantId()));

        int qty = Math.max(1, request.getQuantity());

        Optional<CartItem> existing = cartItemRepository
                .findByCartCartIdAndVariantVariantId(cart.getCartId(), variant.getVariantId());

        int requestedQty = existing.isPresent() ? existing.get().getQuantity() + qty : qty;
        int availableStock = inventoryService.getInventoryByVariantId(variant.getVariantId()).getQuantity();

        if (requestedQty > availableStock) {
            throw new RuntimeException("Sản phẩm không đủ số lượng tồn kho. (Còn " + availableStock + " sản phẩm)");
        }

        if (existing.isPresent()) {
            CartItem item = existing.get();
            item.setQuantity(requestedQty);
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setVariant(variant);
            item.setQuantity(requestedQty);
            item.setAddedAt(LocalDateTime.now());
            cartItemRepository.save(item);
        }

        return toCartResponse(cart);
    }

    @Override
    public CartResponse updateItem(String email, int cartItemId, int quantity) {
        Account account = getAccount(email);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found: " + cartItemId));

        if (!item.getCart().getAccount().getAccountId().equals(account.getAccountId()))
            throw new RuntimeException("Không có quyền với cart item này");

        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            int availableStock = inventoryService.getInventoryByVariantId(item.getVariant().getVariantId()).getQuantity();
            if (quantity > availableStock) {
                throw new RuntimeException("Sản phẩm không đủ số lượng tồn kho. (Còn " + availableStock + " sản phẩm)");
            }
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        return toCartResponse(item.getCart());
    }

    @Override
    public CartResponse removeItem(String email, int cartItemId) {
        Account account = getAccount(email);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found: " + cartItemId));

        if (!item.getCart().getAccount().getAccountId().equals(account.getAccountId()))
            throw new RuntimeException("Không có quyền với cart item này");

        Cart cart = item.getCart();
        cartItemRepository.delete(item);
        return toCartResponse(cart);
    }

    // ===== HELPERS =====

    private Account getAccount(String email) {
        return accountRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found: " + email));
    }

    private Cart getOrCreateCart(Account account) {
        return cartRepository.findByAccountAccountId(account.getAccountId())
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setAccount(account);
                    cart.setCreatedAt(LocalDateTime.now());
                    cart.setUpdatedAt(LocalDateTime.now());
                    return cartRepository.save(cart);
                });
    }

    private CartResponse toCartResponse(Cart cart) {
        List<CartItem> items = cartItemRepository.findByCartCartId(cart.getCartId());

        List<CartItemResponse> itemResponses = items.stream()
                .map(this::toCartItemResponse)
                .collect(Collectors.toList());

        BigDecimal totalAmount = itemResponses.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalQuantity = itemResponses.stream()
                .mapToInt(CartItemResponse::getQuantity)
                .sum();

        CartResponse res = new CartResponse();
        res.setCartId(cart.getCartId());
        res.setItems(itemResponses);
        res.setTotalQuantity(totalQuantity);
        res.setTotalAmount(totalAmount);
        return res;
    }

    private CartItemResponse toCartItemResponse(CartItem item) {
        ProductVariant variant = item.getVariant();
        Product product = variant.getProduct();

        String imageUrl = productImageRepository.findByProductProductId(product.getProductId())
                .stream()
                .filter(ProductImage::isThumbnail)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse(null);

        CartItemResponse res = new CartItemResponse();
        res.setCartItemId(item.getCartItemId());
        res.setVariantId(variant.getVariantId());
        res.setProductId(product.getProductId());
        res.setProductName(product.getProductName());
        res.setImageUrl(imageUrl);
        res.setSku(variant.getSku());
        res.setSize(variant.getSize());
        res.setColor(variant.getColor());
        res.setPrice(variant.getPrice());
        res.setQuantity(item.getQuantity());
        res.setSubtotal(variant.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        return res;
    }
}