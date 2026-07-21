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
        return comboRepository.findAll();
    }

    @Override
    public List<Combo> getActiveCombos() {
        return comboRepository.findByStatus("active");
    }

    @Override
    public Combo getComboById(int id) {
        Optional<Combo> combo = comboRepository.findById(id);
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
            combo.setComboName(updatedCombo.getComboName());
            combo.setDescription(updatedCombo.getDescription());
            combo.setPrice(updatedCombo.getPrice());
            combo.setOriginalPrice(updatedCombo.getOriginalPrice());
            combo.setImageUrl(updatedCombo.getImageUrl());
            combo.setStatus(updatedCombo.getStatus());
            combo.setUpdatedAt(LocalDateTime.now());
            return comboRepository.save(combo);
        }
        return null;
    }

    @Override
    public void deleteCombo(int id) {
        comboRepository.deleteById(id);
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
        comboImageRepository.deleteById(imageId);
    }

    @Override
    public String uploadComboThumbnail(org.springframework.web.multipart.MultipartFile file) throws java.io.IOException {
        return r2StorageService.uploadProductImage(file);
    }

    @Autowired
    private com.velaro.velaro_backend.repository.ComboItemRepository comboItemRepository;

    @Autowired
    private com.velaro.velaro_backend.repository.ProductRepository productRepository;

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
