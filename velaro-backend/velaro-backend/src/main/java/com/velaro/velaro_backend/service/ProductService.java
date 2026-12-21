package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.request.*;
import com.velaro.velaro_backend.dto.response.*;
import java.util.List;

public interface ProductService {
    List<ProductResponse> getAllProducts();
    ProductResponse getProductById(int id);
    ProductResponse createProduct(ProductRequest request);
    ProductResponse updateProduct(int id, ProductRequest request);
    void deleteProduct(int id);

    List<ProductVariantResponse> getVariantsByProductId(int productId);
    ProductVariantResponse createVariant(ProductVariantRequest request);
    ProductVariantResponse updateVariant(int variantId, ProductVariantRequest request);
    void deleteVariant(int variantId);

    AutocompleteResponse autocomplete(String keyword, int productLimit);

    List<ProductResponse> getRecommendations(Integer productId, String keyword, List<Integer> excludeIds, int limit);
}