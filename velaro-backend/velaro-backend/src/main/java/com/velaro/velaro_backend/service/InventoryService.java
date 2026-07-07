package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.AdjustStockRequest;
import com.velaro.velaro_backend.dto.response.InventoryResponse;
import com.velaro.velaro_backend.entity.Inventory;

import java.util.List;

public interface InventoryService {
    List<InventoryResponse> getAllInventories();
    InventoryResponse getInventoryByVariantId(int variantId);
    InventoryResponse adjustStock(int variantId, AdjustStockRequest request);
    void checkAndReduceStock(int variantId, int quantity);
    void restoreStock(int variantId, int quantity);
    void initializeInventoryForVariant(int variantId);
}
