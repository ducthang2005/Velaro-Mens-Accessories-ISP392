package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.AutocompleteResponse;
import com.velaro.velaro_backend.dto.response.ProductPreviewDTO;
import com.velaro.velaro_backend.dto.response.ProductResponse;
import com.velaro.velaro_backend.entity.Brand;
import com.velaro.velaro_backend.entity.Category;
import com.velaro.velaro_backend.entity.Product;
import com.velaro.velaro_backend.entity.ProductImage;
import com.velaro.velaro_backend.entity.ProductVariant;
import com.velaro.velaro_backend.repository.BrandRepository;
import com.velaro.velaro_backend.repository.CategoryRepository;
import com.velaro.velaro_backend.repository.InventoryRepository;
import com.velaro.velaro_backend.repository.ProductImageRepository;
import com.velaro.velaro_backend.repository.ProductRepository;
import com.velaro.velaro_backend.repository.ProductVariantRepository;
import com.velaro.velaro_backend.repository.ReviewRepository;
import com.velaro.velaro_backend.service.impl.ProductServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceSearchRecommendationTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductVariantRepository variantRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private BrandRepository brandRepository;
    @Mock
    private ProductImageRepository productImageRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private InventoryService inventoryService;
    @Mock
    private InventoryRepository inventoryRepository;
    @Mock
    private SecurityLogService securityLogService;

    @InjectMocks
    private ProductServiceImpl productService;

    private Category catWatch;
    private Category catWallet;
    private Category catBelt;
    private Brand brandVelaro;
    private Brand brandTissot;

    @BeforeEach
    void setUp() {
        catWatch = new Category();
        catWatch.setCategoryId(1);
        catWatch.setCategoryName("Đồng hồ");

        catWallet = new Category();
        catWallet.setCategoryId(2);
        catWallet.setCategoryName("Ví da");

        catBelt = new Category();
        catBelt.setCategoryId(3);
        catBelt.setCategoryName("Thắt lưng");

        brandVelaro = new Brand();
        brandVelaro.setBrandId(1);
        brandVelaro.setBrandName("Velaro");

        brandTissot = new Brand();
        brandTissot.setBrandId(2);
        brandTissot.setBrandName("Tissot");
    }

    private Product buildProduct(int id, String name, Category cat, Brand brand, String status, String desc) {
        Product p = new Product();
        p.setProductId(id);
        p.setProductName(name);
        p.setCategory(cat);
        p.setBrand(brand);
        p.setStatus(status);
        p.setDescription(desc);
        return p;
    }

    private ProductImage buildImage(Product p, String url, boolean thumbnail) {
        ProductImage img = new ProductImage();
        img.setProduct(p);
        img.setImageUrl(url);
        img.setThumbnail(thumbnail);
        return img;
    }

    private ProductVariant buildVariant(int vid, Product p, BigDecimal price) {
        ProductVariant v = new ProductVariant();
        v.setVariantId(vid);
        v.setProduct(p);
        v.setPrice(price);
        v.setStatus("active");
        return v;
    }

    @Test
    void autocompleteBlankQueryReturnsEmptyWithoutDbHit() {
        AutocompleteResponse res = productService.autocomplete("   ", 4);
        assertTrue(res.getSuggestions().isEmpty());
        assertTrue(res.getProducts().isEmpty());
        assertTrue(res.getRelatedProducts().isEmpty());
        verifyNoInteractions(productRepository);
    }

    @Test
    void autocompleteMatchesDiacriticsSpacingExcludesInactiveAndDeduplicatesRelated() {
        Product p1 = buildProduct(1, "Đồng hồ Velaro Classic", catWatch, brandVelaro, "active", "Dây da Ý");
        Product p2 = buildProduct(2, "Đồng hồ Tissot Sport", catWatch, brandTissot, "active", "Thép không gỉ");
        Product p3 = buildProduct(3, "Ví da Velaro Slim", catWallet, brandVelaro, "active", "Da bò thật");
        Product p4 = buildProduct(4, "Thắt lưng nam Classic", catBelt, brandTissot, "active", "Khóa tự động");
        Product inactive = buildProduct(5, "Đồng hồ Velaro Hidden", catWatch, brandVelaro, "inactive", "Ẩn");

        when(productRepository.findAllActiveWithCategoryAndBrand())
                .thenReturn(List.of(p1, p2, p3, p4, inactive));
        when(productImageRepository.findByProductProductIdIn(anyList()))
                .thenReturn(List.of(
                        buildImage(p1, "https://img/1.jpg", true),
                        buildImage(p3, "https://img/3.jpg", true)));
        when(variantRepository.findByProductProductIdIn(anyList()))
                .thenReturn(List.of(
                        buildVariant(11, p1, BigDecimal.valueOf(2500000)),
                        buildVariant(13, p3, BigDecimal.valueOf(890000))));

        AutocompleteResponse res = productService.autocomplete("d ong ho", 4);

        assertEquals(2, res.getProducts().size());
        Set<Integer> matchedIds = res.getProducts().stream()
                .map(ProductPreviewDTO::getId)
                .collect(Collectors.toSet());
        assertEquals(Set.of(1, 2), matchedIds);
        assertFalse(res.getSuggestions().contains("Đồng hồ Velaro Hidden"));

        Set<Integer> relatedIds = res.getRelatedProducts().stream()
                .map(ProductPreviewDTO::getId)
                .collect(Collectors.toSet());
        assertTrue(relatedIds.stream().noneMatch(matchedIds::contains));
        assertFalse(relatedIds.contains(5));
        assertEquals(2, relatedIds.size());

        // Verify bulk fetch happened exactly once for union of products + relatedProducts
        verify(productImageRepository, times(1)).findByProductProductIdIn(anyList());
        verify(variantRepository, times(1)).findByProductProductIdIn(anyList());
    }

    @Test
    void autocompleteNoMatchReturnsFallbackRelatedProducts() {
        Product p1 = buildProduct(1, "Ví da Slim", catWallet, brandVelaro, "active", "");
        Product p2 = buildProduct(2, "Thắt lưng nam", catBelt, brandVelaro, "active", "");

        when(productRepository.findAllActiveWithCategoryAndBrand()).thenReturn(List.of(p1, p2));
        when(productImageRepository.findByProductProductIdIn(anyList())).thenReturn(List.of());
        when(variantRepository.findByProductProductIdIn(anyList())).thenReturn(List.of());

        AutocompleteResponse res = productService.autocomplete("khongtontai", 4);

        assertTrue(res.getSuggestions().isEmpty());
        assertTrue(res.getProducts().isEmpty());
        assertEquals(2, res.getRelatedProducts().size());
    }

    @Test
    void getRecommendationsRanksCategoryThenBrandThenBackfillsAndRespectsExcludes() {
        Product anchor = buildProduct(1, "Ví da Velaro A1", catWallet, brandVelaro, "active", "");
        Product sameCatDifferentBrand = buildProduct(2, "Ví da Tissot B1", catWallet, brandTissot, "active", "");
        Product diffCatSameBrand = buildProduct(3, "Đồng hồ Velaro C1", catWatch, brandVelaro, "active", "");
        Product excluded = buildProduct(4, "Ví da Velaro D1", catWallet, brandVelaro, "active", "");
        Product unrelatedNew = buildProduct(5, "Thắt lưng Tissot E1", catBelt, brandTissot, "active", "");
        Product inactive = buildProduct(6, "Ví da Velaro Hidden", catWallet, brandVelaro, "inactive", "");

        when(productRepository.findAllActiveWithCategoryAndBrand())
                .thenReturn(List.of(anchor, sameCatDifferentBrand, diffCatSameBrand, excluded, unrelatedNew, inactive));
        when(productImageRepository.findByProductProductIdIn(anyList())).thenReturn(List.of());
        when(variantRepository.findByProductProductIdIn(anyList())).thenReturn(List.of());
        when(reviewRepository.getReviewStatsByProductIds(anyList())).thenReturn(List.of());

        List<ProductResponse> recs = productService.getRecommendations(1, null, List.of(4), 3);

        assertEquals(3, recs.size());
        assertEquals(2, recs.get(0).getProductId()); // same category (+50)
        assertEquals(3, recs.get(1).getProductId()); // same brand (+25)
        assertEquals(5, recs.get(2).getProductId()); // backfill newest active
        assertTrue(recs.stream().noneMatch(r -> r.getProductId() == 1 || r.getProductId() == 4 || r.getProductId() == 6));
    }
}
