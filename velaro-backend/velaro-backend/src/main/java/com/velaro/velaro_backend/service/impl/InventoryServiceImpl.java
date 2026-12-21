package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.dto.request.AdjustStockRequest;
import com.velaro.velaro_backend.dto.response.InventoryResponse;
import com.velaro.velaro_backend.entity.Inventory;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.InventoryRepository;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import com.velaro.velaro_backend.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductVariantRepository productVariantRepository;

    @Override
    @Transactional
    public List<InventoryResponse> getAllInventories() {
        List<ProductVariant> variants = productVariantRepository.findAllWithProductDetails();
        if (variants.isEmpty()) {
            return List.of();
        }

        Map<Integer, Inventory> byVariantId = inventoryRepository.findAllWithVariantDetails().stream()
                .filter(inv -> inv.getVariant() != null)
                .collect(Collectors.toMap(
                        inv -> inv.getVariant().getVariantId(),
                        inv -> inv,
                        (existing, duplicate) -> existing));

        List<Inventory> missingInventories = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        for (ProductVariant variant : variants) {
            if (!byVariantId.containsKey(variant.getVariantId())) {
                Inventory newInventory = new Inventory();
                newInventory.setVariant(variant);
                newInventory.setQuantity(0);
                newInventory.setLastUpdated(now);
                missingInventories.add(newInventory);
            }
        }

        if (!missingInventories.isEmpty()) {
            for (Inventory saved : inventoryRepository.saveAll(missingInventories)) {
                if (saved.getVariant() != null) {
                    byVariantId.put(saved.getVariant().getVariantId(), saved);
                }
            }
        }

        return variants.stream()
                .map(variant -> byVariantId.get(variant.getVariantId()))
                .filter(java.util.Objects::nonNull)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public InventoryResponse getInventoryByVariantId(int variantId) {
        Inventory inventory = getOrCreateInventory(variantId);
        return mapToResponse(inventory);
    }

    @Override
    @Transactional
    public InventoryResponse adjustStock(int variantId, AdjustStockRequest request) {
        Inventory inventory = getOrCreateInventory(variantId);
        
        inventory.setQuantity(inventory.getQuantity() + request.getQuantityChange());
        if (inventory.getQuantity() < 0) {
            throw new RuntimeException("Tồn kho không thể âm.");
        }
        
        inventory.setLastUpdated(LocalDateTime.now());
        Inventory saved = inventoryRepository.save(inventory);
        
        return mapToResponse(saved);
    }

    @Override
    @Transactional
    public void checkAndReduceStock(int variantId, int quantity) {
        if (quantity <= 0) return;
        
        getOrCreateInventory(variantId);
        
        Inventory inventory = inventoryRepository.findByVariant_VariantIdForUpdate(variantId)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại trong kho."));
                
        if (inventory.getQuantity() < quantity) {
            throw new RuntimeException("Sản phẩm không đủ số lượng trong kho.");
        }
        
        inventory.setQuantity(inventory.getQuantity() - quantity);
        inventory.setLastUpdated(LocalDateTime.now());
        inventoryRepository.save(inventory);
    }

    @Override
    @Transactional
    public void restoreStock(int variantId, int quantity) {
        if (quantity <= 0) return;
        
        Inventory inventory = getOrCreateInventory(variantId);
        inventory.setQuantity(inventory.getQuantity() + quantity);
        inventory.setLastUpdated(LocalDateTime.now());
        inventoryRepository.save(inventory);
    }

    @Override
    @Transactional
    public void initializeInventoryForVariant(int variantId) {
        getOrCreateInventory(variantId);
    }
    
    private Inventory getOrCreateInventory(int variantId) {
        return inventoryRepository.findByVariant_VariantId(variantId).orElseGet(() -> {
            ProductVariant variant = productVariantRepository.findById(variantId)
                    .orElseThrow(() -> new RuntimeException("Variant not found"));
            
            Inventory newInventory = new Inventory();
            newInventory.setVariant(variant);
            newInventory.setQuantity(0);
            newInventory.setLastUpdated(LocalDateTime.now());
            return inventoryRepository.save(newInventory);
        });
    }

    private InventoryResponse mapToResponse(Inventory inventory) {
        InventoryResponse response = new InventoryResponse();
        response.setInventoryId(inventory.getInventoryId());
        response.setQuantity(inventory.getQuantity());
        response.setLastUpdated(inventory.getLastUpdated());
        
        if (inventory.getVariant() != null) {
            response.setVariantId(inventory.getVariant().getVariantId());
            response.setVariantSku(inventory.getVariant().getSku());
            response.setVariantSize(inventory.getVariant().getSize());
            response.setVariantColor(inventory.getVariant().getColor());
            
            if (inventory.getVariant().getProduct() != null) {
                response.setProductId(inventory.getVariant().getProduct().getProductId());
                response.setProductName(inventory.getVariant().getProduct().getProductName());
            }
        }
        
        return response;
    }
}
