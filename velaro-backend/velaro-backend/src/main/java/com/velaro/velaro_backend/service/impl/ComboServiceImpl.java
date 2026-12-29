package com.velaro.velaro_backend.service.impl;

import com.velaro.velaro_backend.entity.Combo;
import com.velaro.velaro_backend.repository.ComboRepository;
import com.velaro.velaro_backend.service.ComboService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ComboServiceImpl implements ComboService {

    @Autowired
    private ComboRepository comboRepository;

    @Override
    public List<Combo> getAllCombos() {
        List<Combo> combos = comboRepository.findAll();
        populateItemImages(combos);
        return combos;
    }

    @Override
    public List<Combo> getActiveCombos() {
        List<Combo> combos = comboRepository.findByStatus("active");
        populateItemImages(combos);
        return combos;
    }

    @Override
    public Combo getComboById(int id) {
        Optional<Combo> combo = comboRepository.findById(id);
        combo.ifPresent(c -> populateItemImages(List.of(c)));
        return combo.orElse(null);
    }

    @Override
    public Combo createCombo(Combo combo) {
        combo.setCreatedAt(LocalDateTime.now());
        combo.setUpdatedAt(LocalDateTime.now());
        if(combo.getStatus() == null) {
            combo.setStatus("active");
        }
        return comboRepository.save(combo);
    }

    @Override
    public Combo updateCombo(int id, Combo updatedCombo) {
        Optional<Combo> existing = comboRepository.findById(id);
        if (existing.isPresent()) {
            Combo combo = existing.get();
            String oldImageUrl = combo.getImageUrl();

            combo.setComboName(updatedCombo.getComboName());
            combo.setDescription(updatedCombo.getDescription());
            combo.setPrice(updatedCombo.getPrice());
            combo.setOriginalPrice(updatedCombo.getOriginalPrice());
            combo.setImageUrl(updatedCombo.getImageUrl());
            combo.setStatus(updatedCombo.getStatus());
            combo.setUpdatedAt(LocalDateTime.now());
            Combo saved = comboRepository.save(combo);

            if (oldImageUrl != null && !oldImageUrl.isEmpty() && !oldImageUrl.equals(saved.getImageUrl())) {
                r2StorageService.deleteProductImageByUrl(oldImageUrl);
            }
            return saved;
        }
        return null;
    }

    @Override
    public void deleteCombo(int id) {
        Combo combo = getComboById(id);
        List<com.velaro.velaro_backend.entity.ComboImage> galleryImages = comboImageRepository.findByComboComboId(id);

        comboRepository.deleteById(id);

        if (combo != null && combo.getImageUrl() != null && !combo.getImageUrl().isEmpty()) {
            r2StorageService.deleteProductImageByUrl(combo.getImageUrl());
        }
        for (com.velaro.velaro_backend.entity.ComboImage img : galleryImages) {
            r2StorageService.deleteProductImageByUrl(img.getImageUrl());
        }
    }

    @Autowired
    private com.velaro.velaro_backend.repository.ComboImageRepository comboImageRepository;

    @Autowired
    private com.velaro.velaro_backend.service.R2StorageService r2StorageService;

    @Override
    public List<com.velaro.velaro_backend.entity.ComboImage> getGalleryImages(int comboId) {
        return comboImageRepository.findByComboComboId(comboId);
    }

    @Override
    public com.velaro.velaro_backend.entity.ComboImage uploadGalleryImage(int comboId, org.springframework.web.multipart.MultipartFile file) {
        Combo combo = getComboById(comboId);
        if (combo == null) throw new RuntimeException("Combo not found");

        try {
            String imageUrl = r2StorageService.uploadProductImage(file);
            com.velaro.velaro_backend.entity.ComboImage image = new com.velaro.velaro_backend.entity.ComboImage();
            image.setCombo(combo);
            image.setImageUrl(imageUrl);
            return comboImageRepository.save(image);
        } catch (java.io.IOException e) {
            throw new RuntimeException("Failed to upload image", e);
        }
    }

    @Override
    public void deleteGalleryImage(int imageId) {
        com.velaro.velaro_backend.entity.ComboImage image = comboImageRepository.findById(imageId).orElse(null);
        comboImageRepository.deleteById(imageId);
        if (image != null) {
            r2StorageService.deleteProductImageByUrl(image.getImageUrl());
        }
    }

    @Override
    public String uploadComboThumbnail(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
        return r2StorageService.uploadProductImage(file);
    }

    @Autowired
    private com.velaro.velaro_backend.repository.ComboItemRepository comboItemRepository;

    @Autowired
    private com.velaro.velaro_backend.repository.ProductRepository productRepository;

    @Autowired
    private com.velaro.velaro_backend.repository.ProductImageRepository productImageRepository;

    private void populateItemImages(List<Combo> combos) {
        if (combos == null || combos.isEmpty()) {
            return;
        }
        List<Integer> comboIds = combos.stream()
                .map(Combo::getComboId)
                .toList();
        List<com.velaro.velaro_backend.entity.ComboItem> allItems =
                comboItemRepository.findByCombo_ComboIdIn(comboIds);
        if (allItems.isEmpty()) {
            combos.forEach(c -> c.setItemImages(List.of()));
            return;
        }

        List<Integer> productIds = allItems.stream()
                .map(ci -> ci.getProduct() != null ? ci.getProduct().getProductId() : null)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();

        java.util.Map<Integer, String> primaryImageByProductId = new java.util.HashMap<>();
        if (!productIds.isEmpty()) {
            List<com.velaro.velaro_backend.entity.ProductImage> allProdImages =
                    productImageRepository.findByProductProductIdIn(productIds);
            for (com.velaro.velaro_backend.entity.ProductImage pi : allProdImages) {
                if (pi.getProduct() == null || pi.getImageUrl() == null || pi.getImageUrl().isBlank()) {
                    continue;
                }
                int pid = pi.getProduct().getProductId();
                if (pi.isThumbnail()) {
                    primaryImageByProductId.put(pid, pi.getImageUrl());
                } else {
                    primaryImageByProductId.putIfAbsent(pid, pi.getImageUrl());
                }
            }
        }

        java.util.Map<Integer, List<com.velaro.velaro_backend.entity.ComboItem>> itemsByComboId =
                allItems.stream().collect(java.util.stream.Collectors.groupingBy(
                        ci -> ci.getCombo().getComboId(),
                        java.util.LinkedHashMap::new,
                        java.util.stream.Collectors.toList()));

        for (Combo combo : combos) {
            List<com.velaro.velaro_backend.entity.ComboItem> items =
                    itemsByComboId.getOrDefault(combo.getComboId(), List.of());
            java.util.LinkedHashSet<String> urls = new java.util.LinkedHashSet<>();
            for (com.velaro.velaro_backend.entity.ComboItem item : items) {
                com.velaro.velaro_backend.entity.Product p = item.getProduct();
                if (p == null) continue;
                String url = primaryImageByProductId.get(p.getProductId());
                if (url != null && !url.isBlank()) {
                    urls.add(url);
                }
            }
            combo.setItemImages(new java.util.ArrayList<>(urls));
        }
    }

    @Override
    public List<com.velaro.velaro_backend.entity.ComboItem> getComboItems(int comboId) {
        return comboItemRepository.findByCombo_ComboId(comboId);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void updateComboItems(int comboId, List<com.velaro.velaro_backend.dto.ComboItemRequest> items) {
        Combo combo = getComboById(comboId);
        if (combo == null) throw new RuntimeException("Combo not found");

        comboItemRepository.deleteByCombo_ComboId(comboId);

        for (com.velaro.velaro_backend.dto.ComboItemRequest req : items) {
            com.velaro.velaro_backend.entity.Product product = productRepository.findById(req.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            com.velaro.velaro_backend.entity.ComboItem item = new com.velaro.velaro_backend.entity.ComboItem();
            item.setCombo(combo);
            item.setProduct(product);
            item.setQuantity(req.getQuantity());
            comboItemRepository.save(item);
        }
    }
}
